let token = '';
const $ = (id) => document.getElementById(id);
const message = (text) => { $('message').textContent = text; };

async function api(url, body) {
  const response = await fetch(url, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  return { ok: response.ok, data: await response.json() };
}

async function showProducts() {
  const { data } = await api('/api/products');
  $('products').replaceChildren(...data.map((product) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.textContent = `Buy ${product.name}`;
    button.addEventListener('click', async () => {
      const result = await api('/api/orders', { items: [{ productId: product.id, quantity: 1 }] });
      message(result.ok ? `Order placed. Total $${(result.data.totalCents / 100).toFixed(2)}` : result.data.error);
    });
    item.append(`${product.name} - $${(product.price_cents / 100).toFixed(2)} `, button);
    return item;
  }));
}

$('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = await api('/api/login', { email: $('email').value, password: $('password').value });
  if (!result.ok) return message(result.data.error);
  token = result.data.token;
  $('login-section').hidden = true;
  $('shop-section').hidden = false;
  message('Signed in');
  return showProducts();
});
