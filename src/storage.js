
const fs = require("node:fs");
const path = require("node:path");

class DailyStorage {
    constructor(filePath) {
        this.filePath = filePath;
        this.data = {
            records: {},
            activeSession: null
        };

        this.load();
    }

    load() {
        try {
            if (fs.existsSync(this.filePath)) {
                const saved = JSON.parse(
                    fs.readFileSync(this.filePath, "utf8")
                );

                this.data = {
                    records: saved.records || {},
                    activeSession: saved.activeSession || null
                };
            }
        } catch (error) {
            console.error("Failed to load daily records:", error);
        }
    }

    save() {
        const tempPath = `${this.filePath}.tmp`;

        fs.mkdirSync(path.dirname(this.filePath), {
            recursive: true
        });

        fs.writeFileSync(
            tempPath,
            JSON.stringify(this.data, null, 2),
            "utf8"
        );

        fs.renameSync(tempPath, this.filePath);
    }

    getDateKey(timestamp = Date.now()) {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    getMidnight(dateKey) {
        const [year, month, day] = dateKey.split("-").map(Number);
        return new Date(year, month - 1, day + 1).getTime();
    }

    getTotal(dateKey) {
        return this.data.records[dateKey]?.totalMilliseconds || 0;
    }

    addTime(dateKey, milliseconds) {
        if (milliseconds <= 0) return;

        if (!this.data.records[dateKey]) {
            this.data.records[dateKey] = {
                totalMilliseconds: 0
            };
        }

        this.data.records[dateKey].totalMilliseconds += milliseconds;
    }

    reconcile(now = Date.now()) {
        const session = this.data.activeSession;

        if (!session) return;

        const currentDate = this.getDateKey(now);

        if (currentDate !== session.dateKey) {
            // Stop at the previous day's midnight.
            const midnight = this.getMidnight(session.dateKey);
            const elapsed = Math.max(
                0,
                Math.min(now, midnight) - session.startedAt
            );

            this.addTime(session.dateKey, elapsed);
            this.data.activeSession = null;
            this.save();
        }
    }

    start() {
        this.reconcile();

        if (this.data.activeSession) {
            return this.getState();
        }

        this.data.activeSession = {
            dateKey: this.getDateKey(),
            startedAt: Date.now()
        };

        this.save();
        return this.getState();
    }

    pause() {
        this.reconcile();

        const session = this.data.activeSession;

        if (session) {
            const elapsed = Math.max(0, Date.now() - session.startedAt);

            this.addTime(session.dateKey, elapsed);
            this.data.activeSession = null;
            this.save();
        }

        return this.getState();
    }

    resetToday() {
        this.reconcile();

        const today = this.getDateKey();

        this.data.records[today] = {
            totalMilliseconds: 0
        };

        this.data.activeSession = null;
        this.save();

        return this.getState();
    }


    getState() {
        this.reconcile();

        const today = this.getDateKey();
        let totalMilliseconds = this.getTotal(today);
        let running = false;

        const session = this.data.activeSession;

        if (session && session.dateKey === today) {
            totalMilliseconds += Math.max(
                0,
                Date.now() - session.startedAt
            );

            running = true;
        }

        const history = Object.entries(this.data.records)
            .map(([date, record]) => ({
                date,
                totalMilliseconds: record.totalMilliseconds
            }));

        // Include today's current total in the history.
        const todayRecord = history.find(record => record.date === today);

        if (todayRecord) {
            todayRecord.totalMilliseconds = totalMilliseconds;
        } else {
            history.push({
                date: today,
                totalMilliseconds
            });
        }

        history.sort((a, b) => b.date.localeCompare(a.date));

        return {
            date: today,
            totalMilliseconds,
            running,
            history
        };
    }

}

module.exports = DailyStorage;
