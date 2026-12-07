
(async function migrateOldData() {
    const API = "http://localhost:3000/api";

    const oldAppointments =
        JSON.parse(localStorage.getItem("appointments") || "[]");

    const oldRepairs =
        JSON.parse(localStorage.getItem("repairs") || "[]");

    const oldPrices =
        JSON.parse(localStorage.getItem("prices") || "[]");

    let added = 0;
    let skipped = 0;
    let errors = 0;

    async function send(endpoint, item, duplicateCheck) {
        try {
            const response = await fetch(API + endpoint);

            if (!response.ok) {
                throw new Error("Could not read " + endpoint);
            }

            const existing = await response.json();

            if (existing.some(duplicateCheck)) {
                skipped++;
                return;
            }

            const result = await fetch(API + endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(item)
            });

            if (result.status === 409) {
                skipped++;
            } else if (result.ok) {
                added++;
            } else {
                const error = await result.json();
                throw new Error(error.message || "Save failed");
            }

        } catch (error) {
            errors++;
            console.error(endpoint, error.message);
        }
    }

    for (const item of oldAppointments) {
        await send("/appointments", item, old =>
            old.customer === item.customer &&
            old.car === item.car &&
            String(old.date).slice(0, 10) === item.date &&
            String(old.time).slice(0, 5) === item.time &&
            old.service === item.service
        );
    }

    for (const item of oldRepairs) {
        await send("/repairs", item, old =>
            old.customer === item.customer &&
            old.car === item.car &&
            old.plate === item.plate &&
            old.notes === item.notes &&
            old.status === item.status
        );
    }

    for (const item of oldPrices) {
        await send("/prices", item, old =>
            old.service.toLowerCase() === item.service.toLowerCase()
        );
    }

    console.log("Migration finished!");
    console.log("Added:", added);
    console.log("Skipped:", skipped);
    console.log("Errors:", errors);
})();
