// ===============================
// SELECT ELEMENTS
// ===============================

const addItemBtn =
  document.getElementById(
    "addItemBtn"
  );

const invoiceItems =
  document.getElementById(
    "invoiceItems"
  );

const subtotalEl =
  document.getElementById(
    "subtotal"
  );

const taxAmountEl =
  document.getElementById(
    "taxAmount"
  );

const discountAmountEl =
  document.getElementById(
    "discountAmount"
  );

const grandTotalEl =
  document.getElementById(
    "grandTotal"
  );

const taxInput =
  document.getElementById(
    "tax"
  );

const discountInput =
  document.getElementById(
    "discount"
  );

const currencySelect =
  document.getElementById(
    "currency"
  );

const themeBtn =
  document.querySelector(
    ".theme-btn"
  );

const saveBtn =
  document.querySelector(
    ".save-btn"
  );

const previewBtn =
  document.getElementById(
    "sidebarPreviewBtn"
  );

const previewModal =
  document.getElementById(
    "previewModal"
  );

const closePreview =
  document.getElementById(
    "closePreview"
  );

const downloadPreviewPdf =
  document.getElementById(
    "downloadPreviewPdf"
  );

const printPreviewBtn =
  document.getElementById(
    "printPreviewBtn"
  );

// ===============================
// DEFAULT CURRENCY
// ===============================

let currencySymbol = "₵";

// ===============================
// ADD NEW ITEM
// ===============================

addItemBtn.addEventListener(
  "click",
  () => {

    const row =
      document.createElement("tr");

    row.innerHTML = `

      <td>
        <input
          type="text"
          class="item-name"
          placeholder="Item Name"
        >
      </td>

      <td>
        <input
          type="number"
          class="qty"
          placeholder="1"
          min="1"
        >
      </td>

      <td>
        <input
          type="number"
          class="price"
          placeholder="0"
          min="0"
        >
      </td>

      <td>
        <input
          type="text"
          class="total"
          placeholder="0"
          readonly
        >
      </td>

      <td>
        <button class="delete-btn">
          ✖
        </button>
      </td>

    `;

    invoiceItems.appendChild(row);

  }
);

// ===============================
// DELETE ITEM
// ===============================

invoiceItems.addEventListener(
  "click",
  (e) => {

    if(
      e.target.classList.contains(
        "delete-btn"
      )
    ){

      e.target
        .closest("tr")
        .remove();

      calculateTotals();

    }

  }
);

// ===============================
// CALCULATE TOTALS
// ===============================

invoiceItems.addEventListener(
  "input",
  calculateTotals
);

taxInput.addEventListener(
  "input",
  calculateTotals
);

discountInput.addEventListener(
  "input",
  calculateTotals
);

function calculateTotals(){

  let subtotal = 0;

  const rows =
    document.querySelectorAll(
      "#invoiceItems tr"
    );

  rows.forEach((row) => {

    const qty =
      parseFloat(
        row.querySelector(".qty")
        ?.value
      ) || 0;

    const price =
      parseFloat(
        row.querySelector(".price")
        ?.value
      ) || 0;

    const total =
      qty * price;

    const totalInput =
      row.querySelector(".total");

    if(totalInput){

      totalInput.value =
        total.toFixed(2);

    }

    subtotal += total;

  });

  // TAX

  const tax =
    parseFloat(
      taxInput.value
    ) || 0;

  const taxAmount =
    subtotal * (tax / 100);

  // DISCOUNT

  const discount =
    parseFloat(
      discountInput.value
    ) || 0;

  const discountAmount =
    subtotal * (discount / 100);

  // GRAND TOTAL

  const grandTotal =
    subtotal +
    taxAmount -
    discountAmount;

  // UPDATE UI

  subtotalEl.textContent =
    `${currencySymbol}${subtotal.toFixed(2)}`;

  taxAmountEl.textContent =
    `${currencySymbol}${taxAmount.toFixed(2)}`;

  discountAmountEl.textContent =
    `${currencySymbol}${discountAmount.toFixed(2)}`;

  grandTotalEl.textContent =
    `${currencySymbol}${grandTotal.toFixed(2)}`;

}

// ===============================
// CURRENCY SWITCH
// ===============================

currencySelect.addEventListener(
  "change",
  () => {

    currencySymbol =
      currencySelect.value;

    calculateTotals();

  }
);

// ===============================
// DARK MODE
// ===============================

themeBtn.addEventListener(
  "click",
  () => {

    document.body.classList.toggle(
      "dark-mode"
    );

  }
);

// ===============================
// SAVE DRAFT
// ===============================

saveBtn.addEventListener(
  "click",
  () => {

    const invoiceData = {

      tax:
        taxInput.value,

      discount:
        discountInput.value,

      currency:
        currencySelect.value,

      html:
        invoiceItems.innerHTML

    };

    localStorage.setItem(
      "invoiceDraft",
      JSON.stringify(invoiceData)
    );

    alert(
      "Invoice Draft Saved!"
    );

  }
);

// ===============================
// LOAD DRAFT
// ===============================

window.addEventListener(
  "load",
  () => {

    const savedDraft =
      localStorage.getItem(
        "invoiceDraft"
      );

    if(savedDraft){

      const data =
        JSON.parse(savedDraft);

      taxInput.value =
        data.tax;

      discountInput.value =
        data.discount;

      currencySelect.value =
        data.currency;

      currencySymbol =
        data.currency;

      invoiceItems.innerHTML =
        data.html;

      calculateTotals();

    }

  }
);

// ===============================
// PREVIEW MODAL
// ===============================

previewBtn.addEventListener(
  "click",
  () => {

    generatePreview();

    previewModal.style.display =
      "flex";

  }
);

closePreview.addEventListener(
  "click",
  () => {

    previewModal.style.display =
      "none";

  }
);

// ===============================
// GENERATE PREVIEW
// ===============================

function generatePreview(){

  // BUSINESS

  const businessName =
    document.getElementById(
      "businessName"
    ).value;

  const businessEmail =
    document.getElementById(
      "businessEmail"
    ).value;

  const businessPhone =
    document.getElementById(
      "businessPhone"
    ).value;

  const businessAddress =
    document.getElementById(
      "businessAddress"
    ).value;

  // CLIENT

  const clientName =
    document.getElementById(
      "clientName"
    ).value;

  const clientEmail =
    document.getElementById(
      "clientEmail"
    ).value;

  const clientPhone =
    document.getElementById(
      "clientPhone"
    ).value;

  const clientAddress =
    document.getElementById(
      "clientAddress"
    ).value;

  // INVOICE

  const invoiceNumber =
    document.getElementById(
      "invoiceNumber"
    ).value;

  const invoiceDate =
    document.getElementById(
      "invoiceDate"
    ).value;

  const dueDate =
    document.getElementById(
      "dueDate"
    ).value;

  const invoiceStatus =
    document.getElementById(
      "invoiceStatus"
    ).value;

  const paymentMethod =
    document.getElementById(
      "paymentMethod"
    ).value;

  const notes =
    document.getElementById(
      "notes"
    ).value;

  // UPDATE BUSINESS

  document.getElementById(
    "previewBusinessName"
  ).textContent =
    businessName ||
    "Business Name";

  document.getElementById(
    "previewBusinessEmail"
  ).textContent =
    businessEmail || "-";

  document.getElementById(
    "previewBusinessPhone"
  ).textContent =
    businessPhone || "-";

  document.getElementById(
    "previewBusinessAddress"
  ).textContent =
    businessAddress || "-";

  // UPDATE CLIENT

  document.getElementById(
    "previewClientName"
  ).textContent =
    clientName || "-";

  document.getElementById(
    "previewClientEmail"
  ).textContent =
    clientEmail || "-";

  document.getElementById(
    "previewClientPhone"
  ).textContent =
    clientPhone || "-";

  document.getElementById(
    "previewClientAddress"
  ).textContent =
    clientAddress || "-";

  // UPDATE INVOICE

  document.getElementById(
    "previewInvoiceNumber"
  ).textContent =
    invoiceNumber || "-";

  document.getElementById(
    "previewDate"
  ).textContent =
    invoiceDate || "-";

  document.getElementById(
    "previewDueDate"
  ).textContent =
    dueDate || "-";

  document.getElementById(
    "previewStatus"
  ).textContent =
    invoiceStatus || "-";

  document.getElementById(
    "previewPaymentMethod"
  ).textContent =
    paymentMethod || "-";

  // TABLE

  const previewTableBody =
    document.getElementById(
      "previewTableBody"
    );

  previewTableBody.innerHTML = "";

  const rows =
    document.querySelectorAll(
      "#invoiceItems tr"
    );

  rows.forEach((row) => {

    const item =
      row.querySelector(".item-name")
      ?.value;

    const qty =
      row.querySelector(".qty")
      ?.value;

    const price =
      row.querySelector(".price")
      ?.value;

    const total =
      row.querySelector(".total")
      ?.value;

    if(
      item === "" &&
      qty === "" &&
      price === ""
    ){
      return;
    }

    previewTableBody.innerHTML += `

      <tr>

        <td>${item || "-"}</td>

        <td>${qty || 0}</td>

        <td>
          ${currencySymbol}${price || 0}
        </td>

        <td>
          ${currencySymbol}${total || 0}
        </td>

      </tr>

    `;

  });

  // SUMMARY

  document.getElementById(
    "previewSubtotal"
  ).textContent =
    subtotalEl.textContent;

  document.getElementById(
    "previewTax"
  ).textContent =
    taxAmountEl.textContent;

  document.getElementById(
    "previewDiscount"
  ).textContent =
    discountAmountEl.textContent;

  document.getElementById(
    "previewGrandTotal"
  ).textContent =
    grandTotalEl.textContent;

  // NOTES

  document.getElementById(
    "previewNotes"
  ).textContent =
    notes ||
    "Thank you for your business.";

}

// ===============================
// PDF DOWNLOAD
// ===============================

downloadPreviewPdf.addEventListener(
  "click",
  () => {

    const invoice =
      document.getElementById(
        "invoicePreview"
      );

    html2canvas(invoice, {

      scale:2,
      useCORS:true

    }).then((canvas) => {

      const imgData =
        canvas.toDataURL(
          "image/png"
        );

      const { jsPDF } =
        window.jspdf;

      const pdf =
        new jsPDF(
          "p",
          "mm",
          "a4"
        );

      const pdfWidth =
        pdf.internal.pageSize.getWidth();

      const margin = 10;

      const contentWidth =
        pdfWidth -
        (margin * 2);

      const contentHeight =
        (canvas.height *
        contentWidth)
        / canvas.width;

      pdf.addImage(
        imgData,
        "PNG",
        margin,
        margin,
        contentWidth,
        contentHeight
      );

      pdf.save(
        "OLU-Invoice.pdf"
      );

    });

  }
);

// ===============================
// LOGO UPLOAD
// ===============================

const logoInput =
  document.getElementById(
    "logoInput"
  );

const logoImage =
  document.getElementById(
    "logoImage"
  );

const logoIcon =
  document.getElementById(
    "logoIcon"
  );

const previewLogo =
  document.getElementById(
    "previewLogo"
  );

let uploadedLogo = "";

logoInput.addEventListener(
  "change",
  function(){

    const file =
      this.files[0];

    if(file){

      const reader =
        new FileReader();

      reader.onload =
        function(e){

        uploadedLogo =
          e.target.result;

        logoImage.src =
          uploadedLogo;

        logoImage.style.display =
          "block";

        logoIcon.style.display =
          "none";

        previewLogo.src =
          uploadedLogo;

        previewLogo.style.display =
          "block";

      };

      reader.readAsDataURL(file);

    }

  }
);

// ===============================
// PRINT FUNCTION
// ===============================

printPreviewBtn.addEventListener(
  "click",
  () => {

    generatePreview();

    const invoiceContent =
      document.getElementById(
        "invoicePreview"
      ).innerHTML;

    const printWindow =
      window.open(
        "",
        "_blank",
        "width=1000,height=800"
      );

    printWindow.document.write(`

      <!DOCTYPE html>

      <html>

      <head>

        <title>
          Print Invoice
        </title>

        <style>
          body{
            font-family:Arial,sans-serif;
            padding:40px;
            color:#0f172a;
            background:white;
          }

          .preview-header{
            display:flex;
            justify-content:space-between;
            align-items:flex-start;
            margin-bottom:40px;
          }

          .preview-logo{
            width:80px;
            height:80px;
            object-fit:cover;
            border-radius:14px;
            display:block;
            margin-bottom:12px;
            margin-left:100px;
          }

          .preview-business{
            text-align:right;
          }

          .preview-grid{
            display:grid;
            grid-template-columns:1fr 1fr 1fr;
            gap:20px;
            margin-bottom:30px;
          }

          table{
            width:100%;
            border-collapse:collapse;
            margin-top:20px;
          }

          table th,
          table td{
            border:1px solid #ddd;
            padding:12px;
            text-align:left;
          }

          .preview-summary{
            width:320px;
            margin-left:auto;
            margin-top:30px;
          }

          .preview-summary-row{
            display:flex;
            justify-content:space-between;
            margin-bottom:12px;
          }

          .grand{
            border-top:2px solid #000;
            padding-top:12px;
            font-size:24px;
            font-weight:bold;
          }

          .preview-notes{
            margin-top:40px;
            border-top:1px solid #ddd;
            padding-top:20px;
          }
        </style>

      </head>

      <body>

        ${invoiceContent}

      </body>

      </html>

    `);

    printWindow.document.close();

    printWindow.onload =
      function(){

      printWindow.focus();

      printWindow.print();

    };

  }
);

// ===============================
// INITIAL CALCULATION
// ===============================

calculateTotals();