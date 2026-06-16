const express = require('express');
const app = express();
const port = 3001;

app.get('/calcular', (req, res) => {
    const a = parseFloat(req.query.a);
    const b = parseFloat(req.query.b);
    res.json({ resultado: a + b });
});

app.listen(port, () => console.log(`Serviço de Soma ativo na porta ${port}`));