// success.js - external script, no inline JS in HTML to avoid parser issues
(function () {
  // helper to format money
  function money(n) {
    return "$" + Number(n || 0).toFixed(2);
  }

  // safe HTML escape
  function escapeHtml(str) {
    if (str === null || str === undefined) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // get booking ref
  var params = new URLSearchParams(window.location.search || "");
  var ref = params.get("ref") || localStorage.getItem("travelnow_lastBookingId");

  // load bookings
  var bookings = [];
  try {
    bookings = JSON.parse(localStorage.getItem("travelnow_bookings") || "[]");
  } catch (e) {
    bookings = [];
  }

  var booking = bookings.find(function (b) {
    return b && String(b.id) === String(ref);
  });

  var detailsBox = document.getElementById("details");

  if (!booking) {
    detailsBox.innerHTML = '<p class="text-red-600 font-semibold text-center">Booking not found.</p>';
  } else {
    detailsBox.innerHTML = [
      '<p><strong>Reference ID:</strong> ' + escapeHtml(booking.id) + '</p>',
      '<p><strong>Destination:</strong> ' + escapeHtml(booking.destination) + '</p>',
      '<p><strong>Dates:</strong> ' + escapeHtml(booking.startDate) + ' → ' + escapeHtml(booking.endDate) + '</p>',
      '<p><strong>Guests:</strong> ' + escapeHtml(String(booking.guests)) + '</p>',
      '<p><strong>Transport:</strong> ' + escapeHtml(booking.transport) + '</p>',
      '<p><strong>Total Price:</strong> ' + money(booking.price) + '</p>'
    ].join("\n");
  }

  // Print handler using Blob (safe)
  var printBtn = document.getElementById("printBtn");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      if (!booking) {
        alert("Cannot print — booking not found.");
        return;
      }

      // Build printable HTML (intentional: do NOT use any string containing '</script>')
      var ticketParts = [
        "<!doctype html>",
        "<html>",
        "<head>",
        "<meta charset='utf-8'/>",
        "<meta name='viewport' content='width=device-width,initial-scale=1' />",
        "<title>Ticket - " + escapeHtml(booking.id) + "</title>",
        "<style>",
          "body{font-family:Arial,Helvetica,sans-serif;padding:20px;color:#111;background:#fff}",
          ".card{max-width:700px;margin:0 auto;border:1px solid #e6eef8;border-radius:10px;padding:18px}",
          ".row{display:flex;justify-content:space-between;padding:8px 0}",
          ".label{color:#374151;font-weight:600}",
        "</style>",
        "</head>",
        "<body>",
          "<div class='card'>",
            "<h2 style='color:#0b5cff;margin-bottom:8px'>TravelNow — Booking Confirmation</h2>",
            "<div class='row'><div class='label'>Reference</div><div>" + escapeHtml(booking.id) + "</div></div>",
            "<div class='row'><div class='label'>Destination</div><div>" + escapeHtml(booking.destination) + "</div></div>",
            "<div class='row'><div class='label'>Dates</div><div>" + escapeHtml(booking.startDate) + " → " + escapeHtml(booking.endDate) + "</div></div>",
            "<div class='row'><div class='label'>Guests</div><div>" + escapeHtml(String(booking.guests)) + "</div></div>",
            "<div class='row'><div class='label'>Transport</div><div>" + escapeHtml(booking.transport) + "</div></div>",
            "<div class='row'><div class='label'>Total</div><div>" + money(booking.price) + "</div></div>",
            "<p style='color:#6b7280;font-size:12px;margin-top:14px'>Generated: " + new Date().toLocaleString() + "</p>",
          "</div>",
        "</body>",
        "</html>"
      ];

      var ticketHtml = ticketParts.join("\n");

      try {
        var blob = new Blob([ticketHtml], { type: "text/html" });
        var url = URL.createObjectURL(blob);
        var popup = window.open(url, "_blank", "width=800,height=600");

        if (!popup) {
          URL.revokeObjectURL(url);
          alert("Popup blocked. Please allow popups for this site to print the ticket.");
          return;
        }

        var printed = false;
        try {
          popup.addEventListener("load", function () {
            if (printed) return;
            printed = true;
            try { popup.focus(); popup.print(); } catch (err) { console.error("Print failed:", err); }
            setTimeout(function () { try { URL.revokeObjectURL(url); } catch(e){} }, 1000);
          }, { once: true });
        } catch (e) {
          // ignore
        }

        // fallback
        setTimeout(function () {
          if (printed) return;
          try { popup.focus(); popup.print(); } catch (err) { console.error("Fallback print failed:", err); }
          try { URL.revokeObjectURL(url); } catch(e){}
        }, 1500);

      } catch (err) {
        console.error("Failed to open printable ticket:", err);
        alert("Unable to open printer window.");
      }
    });
  }
})();
