// email.js - cart & booking handler with EmailJS integration

// Replace these IDs with your EmailJS user/service/template IDs
const EMAILJS_USER_ID = 'YOUR_EMAILJS_USER_ID';
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

// Simple cart state
const cart = [];

function formatCurrency(num){
  return '₹' + Number(num).toFixed(2);
}

function renderCart(){
  const tbody = document.getElementById('cart-body');
  tbody.innerHTML = '';
  let total = 0;
  cart.forEach((item, idx) => {
    const tr = document.createElement('tr');
    const sno = document.createElement('td'); sno.textContent = idx + 1;
    const name = document.createElement('td'); name.textContent = item.name;
    const price = document.createElement('td'); price.textContent = formatCurrency(item.price);
    tr.appendChild(sno); tr.appendChild(name); tr.appendChild(price);
    tbody.appendChild(tr);
    total += Number(item.price);
  });
  document.getElementById('total-amount').textContent = formatCurrency(total);
}

function addToCart(name, price){
  // avoid duplicates: if item exists, don't add
  const exists = cart.find(i => i.name === name);
  if(!exists){
    cart.push({name, price});
    renderCart();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // init EmailJS
  if(window.emailjs && EMAILJS_USER_ID !== 'YOUR_EMAILJS_USER_ID'){
    emailjs.init(EMAILJS_USER_ID);
  }

  // wire add buttons
  // helper: reset all service buttons (show add, hide remove)
  function resetServiceButtons(){
    document.querySelectorAll('.service').forEach(row => {
      const addBtn = row.querySelector('.add-btn');
      const removeBtn = row.querySelector('.remove-btn');
      if(addBtn) addBtn.hidden = false;
      if(removeBtn) removeBtn.hidden = true;
    });
  }

  // wire add buttons and remove buttons
  document.querySelectorAll('.service').forEach(row => {
    const addBtn = row.querySelector('.add-btn');
    const removeBtn = row.querySelector('.remove-btn');
    if(addBtn){
      addBtn.addEventListener('click', (e) => {
        const name = addBtn.dataset.name;
        const price = addBtn.dataset.price;
        addToCart(name, price);
        // toggle visibility
        addBtn.hidden = true;
        if(removeBtn) removeBtn.hidden = false;
      });
    }
    if(removeBtn){
      removeBtn.addEventListener('click', (e) => {
        const name = removeBtn.dataset.name;
        const idx = cart.findIndex(i => i.name === name);
        if(idx > -1) cart.splice(idx,1);
        renderCart();
        // toggle visibility back
        removeBtn.hidden = true;
        if(addBtn) addBtn.hidden = false;
      });
    }
  });

  // booking form
  const form = document.getElementById('booking-form');
  const confirmation = document.getElementById('confirmation');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();

    if(!fullName || !email){
      confirmation.hidden = false;
      confirmation.textContent = 'Please provide your name and email.';
      confirmation.style.background = '#fff3f3';
      confirmation.style.color = '#9f1239';
      return;
    }

    if(cart.length === 0){
      confirmation.hidden = false;
      confirmation.textContent = 'Your cart is empty. Please add services before booking.';
      confirmation.style.background = '#fff3f3';
      confirmation.style.color = '#9f1239';
      return;
    }

    // prepare email template params
    const itemsList = cart.map((c,i) => `${i+1}. ${c.name} - ${formatCurrency(c.price)}`).join('\n');
    const total = cart.reduce((s,i) => s + Number(i.price), 0);

    const templateParams = {
      full_name: fullName,
      email: email,
      phone: phone,
      items: itemsList,
      total: formatCurrency(total)
    };

    // If user replaced EmailJS IDs, send email. Otherwise only show confirmation message.
    if(window.emailjs && EMAILJS_USER_ID !== 'YOUR_EMAILJS_USER_ID'){
      emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(() => {
          showConfirmation();
        }, (err) => {
          console.error('EmailJS error', err);
          confirmation.hidden = false;
          confirmation.textContent = 'Booking failed to send. Please try again later.';
          confirmation.style.background = '#fff3f3';
          confirmation.style.color = '#9f1239';
        });
    } else {
      // Developer instructions: EmailJS not configured; show message and log the payload
      console.log('Would send email with params:', templateParams);
      showConfirmation();
    }
  });

  function showConfirmation(){
    confirmation.hidden = false;
    confirmation.textContent = 'Thank you For Booking the Service. We will get back to you soon!';
    confirmation.style.background = '#ecfdf5';
    confirmation.style.color = '#065f46';
    // clear cart and form
    cart.length = 0;
    renderCart();
    // reset add/remove buttons
    resetServiceButtons();
    form.reset();
  }
  // ensure initial state
  resetServiceButtons();
});
