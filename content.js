let lastTable = null;

document.addEventListener("contextmenu", e => {
    lastTable = e.target.closest("table");
});

chrome.runtime.onMessage.addListener((msg) => {
    if (!lastTable) return;

    const data = extractTable(lastTable);
    let output = "";

    switch (msg.format) {
        case "json_aoa": output = toJsonAoA(data); break;
        case "json_aoo": output = toJsonAoO(data); break;
        case "md": output = toMarkdown(data); break;
        case "md_records": output = toMarkdownRecords(data); break;
    }

    copyToClipboard(output);
});

// ===== core logic =====

function extractTable(table) {
    const trs = Array.from(table.querySelectorAll("tr"));

    const headerRows = trs.filter(tr => tr.querySelectorAll("th").length > 0);
    const dataRows = trs.filter(tr => tr.querySelectorAll("td").length > 0);

    const dataCells = dataRows.map(tr =>
        Array.from(tr.querySelectorAll("td")).map(td => td.innerText.trim())
    );

    const columnCount = Math.max(...dataCells.map(r => r.length), 0);

    // Pick the last header row whose column count matches data rows
    let headers = [];
    for (const tr of headerRows) {
        const cells = Array.from(tr.querySelectorAll("th")).map(th => th.innerText.trim());
        if (cells.length === columnCount) {
            headers = cells;
        }
    }

    // Fallback: generate headers if none matched
    if (headers.length === 0 && columnCount > 0) {
        headers = Array.from({ length: columnCount }, (_, i) => `Column ${i + 1}`);
    }

    return { headers, rows: dataCells };
}

function toJsonAoA(data) {
    return JSON.stringify([data.headers, ...data.rows], null, 2);
}

function toJsonAoO(data) {
    const out = data.rows.map(r => {
        const obj = {};
        data.headers.forEach((h, i) => obj[h] = r[i] ?? "");
        return obj;
    });
    return JSON.stringify(out, null, 2);
}

function toMarkdown(data) {
    const header = `| ${data.headers.join(" | ")} |`;
    const sep = `| ${data.headers.map(() => "---").join(" | ")} |`;
    const rows = data.rows.map(r => `| ${r.join(" | ")} |`);
    return [header, sep, ...rows].join("\n");
}

function toMarkdownRecords(data) {
    return data.rows.map(function (row, rowIndex) {
        var lines = data.headers.map(function (h, i) {
            var v = row[i] || "";
            if (v.indexOf("\n") !== -1) {
                return "- " + h + ":\n" + v
                    .split("\n")
                    .map(function (l) { return "    " + l; })
                    .join("\n");
            }
            return "- " + h + ": " + v;
        });
        if (rowIndex === 0) {
            return lines.join("\n");
        }
        return ["---"].concat(lines).join("\n");
    }).join("\n");
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
}
