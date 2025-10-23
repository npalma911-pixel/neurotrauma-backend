const express = require('express');
const cors = require('cors');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

app.post('https://neurotrauma-backend.onrender.com/create-checkout-session', async (req, res) => {
  const { servicio } = req.body;
  let priceId;

  if (servicio === 'segunda_opinion') {
    priceId = process.env.PRICE_SEGUNDA_OPINION;
  } else {
    priceId = process.env.PRICE_TELECONSULTA;
  }

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'payment',
      success_url: process.env.FRONTEND_URL + '/success',
      cancel_url: process.env.FRONTEND_URL + '/cancel',
    });
    res.json({ id: session.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor backend activo en puerto ${PORT}`));
