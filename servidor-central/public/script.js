// Função para verificar o status de todos os microserviços
async function verificarStatus() {
    const servicos = ['soma', 'subtracao', 'multiplicacao', 'divisao'];
    
    try {
        const response = await fetch('/api/status');
        if (!response.ok) throw new Error();
        const status = await response.json();
        
        servicos.forEach(nome => {
            const item = document.getElementById(`status-${nome}`);
            if (item) {
                const dot = item.querySelector('.status-dot');
                if (status[nome] === 'online') {
                    dot.className = 'status-dot online';
                } else {
                    dot.className = 'status-dot offline';
                }
            }
        });
    } catch (error) {
        console.error("Erro ao verificar status dos serviços.");
        // Em caso de erro, marca todos como offline
        servicos.forEach(nome => {
            const item = document.getElementById(`status-${nome}`);
            if (item) {
                item.querySelector('.status-dot').className = 'status-dot offline';
            }
        });
    }
}

// Executa a verificação ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
    verificarStatus();
    // Verifica a cada 10 segundos automaticamente
    setInterval(verificarStatus, 10000);
});

async function calcular(operacao) {
    const a = document.getElementById('num1').value;
    const b = document.getElementById('num2').value;
    const divResultado = document.getElementById('resultado');

    if (a === '' || b === '') {
        divResultado.innerText = 'Preencha os dois números.';
        divResultado.className = 'resultado-value error';
        return;
    }

    divResultado.innerText = 'Calculando...';
    divResultado.className = 'resultado-value loading';

    try {
        const response = await fetch(`/api/${operacao}?a=${a}&b=${b}`);
        const data = await response.json();

        if (response.status !== 200 || data.erro) {
            divResultado.innerText = data.erro || "Erro inesperado na operação.";
            divResultado.className = 'resultado-value error';
        } else {
            const resVal = data.resultado;
            if (typeof resVal === 'number') {
                // Se for decimal com muitas casas, limita a visualização
                if (resVal.toString().includes('.') && resVal.toString().split('.')[1].length > 6) {
                    divResultado.innerText = Number(resVal.toFixed(6));
                } else {
                    divResultado.innerText = resVal;
                }
            } else {
                divResultado.innerText = resVal;
            }
            divResultado.className = 'resultado-value success';
        }
    } catch (error) {
        divResultado.innerText = "Falha de comunicação com o servidor central.";
        divResultado.className = 'resultado-value error';
    }
}