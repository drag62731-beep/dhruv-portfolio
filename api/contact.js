function sendJson(res, statusCode, payload) {
  if (typeof res.status === "function") {
    var response = res.status(statusCode);
    if (response && typeof response.json === "function") return response.json(payload);
  }

  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  return res.end(JSON.stringify(payload));
}

function cleanSingleLine(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function cleanMessage(value, maxLength) {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  return {};
}

module.exports = async function handler(req, res) {
  if (!req || String(req.method || "").toUpperCase() !== "POST") {
    return sendJson(res, 405, { ok: false, error: "Method not allowed" });
  }

  var body;
  try {
    body = readBody(req);
  } catch (error) {
    return sendJson(res, 400, { ok: false, error: "Please check the submitted fields" });
  }

  if (String(body.website || "").trim()) {
    return sendJson(res, 200, { ok: true });
  }

  var fields = {
    name: cleanSingleLine(body.name, 120),
    email: cleanSingleLine(body.email, 254).toLowerCase(),
    business: cleanSingleLine(body.business, 160),
    team_size: cleanSingleLine(body.team_size, 32),
    bottleneck: cleanMessage(body.bottleneck, 4000)
  };

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var validTeamSizes = ["1-5", "6-20", "20+"];
  if (
    fields.name.length < 2 ||
    !emailPattern.test(fields.email) ||
    fields.business.length < 2 ||
    validTeamSizes.indexOf(fields.team_size) === -1 ||
    fields.bottleneck.length < 10
  ) {
    return sendJson(res, 400, { ok: false, error: "Please check the submitted fields" });
  }

  var apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return sendJson(res, 503, { ok: false, error: "Email service not configured" });
  }

  var labeledFields = [
    ["Name", fields.name],
    ["Email", fields.email],
    ["Business Type", fields.business],
    ["Team Size", fields.team_size],
    ["Biggest Manual Bottleneck", fields.bottleneck]
  ];
  var text = labeledFields.map(function (entry) {
    return entry[0] + ":\n" + entry[1];
  }).join("\n\n");
  var htmlRows = labeledFields.map(function (entry) {
    var label = escapeHtml(entry[0]);
    var value = escapeHtml(entry[1]).replace(/\n/g, "<br>");
    return "<tr><th align=\"left\" valign=\"top\">" + label + "</th><td>" + value + "</td></tr>";
  }).join("");
  var html =
    "<div><h1>New Workflow Fit Brief</h1><table><tbody>" +
    htmlRows +
    "</tbody></table></div>";

  try {
    var resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Dhruv Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO_EMAIL || "bha201542@gmail.com"],
        reply_to: fields.email,
        subject: "New Workflow Fit Brief: " + fields.name,
        text: text,
        html: html
      })
    });

    if (!resendResponse.ok) {
      return sendJson(res, 502, { ok: false, error: "Unable to send right now" });
    }

    return sendJson(res, 200, { ok: true });
  } catch (error) {
    return sendJson(res, 502, { ok: false, error: "Unable to send right now" });
  }
};
