// =====================================================
//  PHARMACY MANAGEMENT SYSTEM - script.js
//  Data is saved in the browser using localStorage,
//  so it stays even after refreshing the page.
// =====================================================

// ---------- STEP 1: Load saved data (or start with empty lists) ----------
let medicines = JSON.parse(localStorage.getItem("medicines")) || [];
let sales = JSON.parse(localStorage.getItem("sales")) || [];

// ---------- STEP 2: Get HTML elements we need ----------
const form = document.getElementById("medicineForm");
const table = document.getElementById("medicineTable");
const searchBox = document.getElementById("search");
const emptyMessage = document.getElementById("emptyMessage");
const salesList = document.getElementById("salesList");


// ---------- STEP 3: Save data to localStorage ----------
function saveData() {
  localStorage.setItem("medicines", JSON.stringify(medicines));
  localStorage.setItem("sales", JSON.stringify(sales));
}


// ---------- STEP 4: Check status of a medicine ----------
function getStatus(medicine) {
  let today = new Date();
  let expiryDate = new Date(medicine.expiry);

  if (expiryDate < today) {
    return "Expired";
  } else if (medicine.quantity < 10) {
    return "Low Stock";
  } else {
    return "In Stock";
  }
}


// ---------- STEP 5: Add a new medicine ----------
form.addEventListener("submit", function (event) {
  event.preventDefault();   // stops the page from reloading

  // Make an object with the values typed in the form
  let newMedicine = {
    name: document.getElementById("name").value,
    company: document.getElementById("company").value,
    price: Number(document.getElementById("price").value),
    quantity: Number(document.getElementById("quantity").value),
    expiry: document.getElementById("expiry").value
  };

  medicines.push(newMedicine);   // add to the array
  saveData();
  form.reset();                  // clear the form
  showMedicines();
});


// ---------- STEP 6: Show medicines in the table ----------
function showMedicines() {
  let searchText = searchBox.value.toLowerCase();
  table.innerHTML = "";          // clear old rows

  let shown = 0;

  for (let i = 0; i < medicines.length; i++) {
    let m = medicines[i];

    // Skip medicines that do not match the search text
    if (!m.name.toLowerCase().includes(searchText)) {
      continue;
    }

    let status = getStatus(m);
    let cssClass = "ok";
    if (status === "Low Stock") cssClass = "low";
    if (status === "Expired") cssClass = "expired";

    // Add one table row for this medicine
    table.innerHTML += `
      <tr>
        <td>${m.name}</td>
        <td>${m.company}</td>
        <td>${m.price}</td>
        <td>${m.quantity}</td>
        <td>${m.expiry}</td>
        <td class="${cssClass}">${status}</td>
        <td>
          <button class="sell-btn" onclick="sellMedicine(${i})">Sell</button>
          <button class="delete-btn" onclick="deleteMedicine(${i})">Delete</button>
        </td>
      </tr>
    `;
    shown++;
  }

  // Show "no medicines" message if nothing is displayed
  emptyMessage.style.display = shown === 0 ? "block" : "none";

  updateSummary();
}


// ---------- STEP 7: Sell a medicine ----------
function sellMedicine(index) {
  let m = medicines[index];

  if (getStatus(m) === "Expired") {
    alert("This medicine is expired and cannot be sold.");
    return;
  }

  let qty = Number(prompt("How many units of " + m.name + " do you want to sell?"));

  if (qty <= 0 || isNaN(qty)) {
    return;   // user cancelled or typed something wrong
  }
  if (qty > m.quantity) {
    alert("Not enough stock! Only " + m.quantity + " available.");
    return;
  }

  m.quantity = m.quantity - qty;   // reduce the stock

  // Save this sale in the history
  sales.unshift({
    name: m.name,
    qty: qty,
    total: qty * m.price,
    date: new Date().toLocaleString()
  });

  saveData();
  showMedicines();
  showSales();
}


// ---------- STEP 8: Delete a medicine ----------
function deleteMedicine(index) {
  if (confirm("Delete " + medicines[index].name + "?")) {
    medicines.splice(index, 1);   // remove 1 item at this position
    saveData();
    showMedicines();
  }
}


// ---------- STEP 9: Update the 4 summary boxes ----------
function updateSummary() {
  let low = 0;
  let expired = 0;
  let value = 0;

  for (let i = 0; i < medicines.length; i++) {
    let status = getStatus(medicines[i]);
    if (status === "Low Stock") low++;
    if (status === "Expired") expired++;
    value += medicines[i].price * medicines[i].quantity;
  }

  document.getElementById("totalMedicines").textContent = medicines.length;
  document.getElementById("lowStock").textContent = low;
  document.getElementById("expiredCount").textContent = expired;
  document.getElementById("totalValue").textContent = value;
}


// ---------- STEP 10: Show sales history ----------
function showSales() {
  salesList.innerHTML = "";

  if (sales.length === 0) {
    salesList.innerHTML = "<li>No sales yet.</li>";
    return;
  }

  for (let i = 0; i < sales.length; i++) {
    let s = sales[i];
    salesList.innerHTML += `<li>${s.date} - Sold ${s.qty} x ${s.name} = ₹${s.total}</li>`;
  }
}


// ---------- STEP 11: Search while typing ----------
searchBox.addEventListener("input", showMedicines);


// ---------- STEP 12: Run when the page opens ----------
showMedicines();
showSales();
