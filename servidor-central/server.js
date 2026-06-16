const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const port = 3000;

// Serve os arquivos estáticos (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// Configuração das URLs dos microserviços com base em variáveis de ambiente
// Fallback para os IPs configurados pelo usuário na rede distribuída
const servicos = {
    soma: process.env.SOMA_URL || 'http://10.163.133.17:3001',
    subtracao: process.env.SUBTRACAO_URL || 'http://10.163.133.30:3002',
    multiplicacao: process.env.MULTIPLICACAO_URL || 'http://10.163.133.13:3003',
    divisao: process.env.DIVISAO_URL || 'http://10.163.133.24:3004'
};

// Rota para verificar a saúde (status) de cada microserviço
app.get('/api/status', async (req, res) => {
    const status = {};
    const promessas = Object.keys(servicos).map(async (nome) => {
        try {
            // Testa conectividade realizando uma operação básica (0 + 0, etc.)
            await axios.get(`${servicos[nome]}/calcular?a=0&b=0`, { timeout: 1500 });
            status[nome] = 'online';
        } catch (error) {
            status[nome] = 'offline';
        }
    });
    await Promise.all(promessas);
    res.json(status);
});

// Rota para se comunicar com os microserviços
app.get('/api/:operacao', async (req, res) => {
    const { operacao } = req.params;
    const { a, b } = req.query;

    if (!servicos[operacao]) {
        return res.status(400).json({ erro: "Operação inválida" });
    }

    // Validação de entrada
    if (a === undefined || b === undefined || isNaN(parseFloat(a)) || isNaN(parseFloat(b))) {
        return res.status(400).json({ erro: "Por favor, forneça dois números válidos nos parâmetros 'a' e 'b'." });
    }

    try {
        // Tenta buscar o resultado no microserviço correspondente
        const response = await axios.get(`${servicos[operacao]}/calcular?a=${a}&b=${b}`, { timeout: 3000 });
        res.json(response.data);
    } catch (error) {
        // Tolerância a falhas: se o serviço cair, avisa o usuário sem derrubar o site
        res.status(503).json({ erro: `O serviço de ${operacao} está offline no momento.` });
    }
});

app.listen(port, '0.0.0.0', () => {
    console.log(`Servidor Central rodando na porta ${port}`);
});

