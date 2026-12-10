const path = require("node:path");

function notFoundHandler(req, res) {
    if (req.path === "/api" || req.path.startsWith("/api/")) {
        return res.status(404).json({ error: "API-ruten blev ikke fundet" });
    }

    return res
        .status(404)
        .type("html")
        .sendFile(path.join(__dirname, "../../public/404.html"));
}

module.exports = notFoundHandler;