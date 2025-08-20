// server.js
const express = require("express");
const axios = require("axios");

const app = express();
const PORT = 3000;

// Sua chave da API do OpenWeatherMap
// Verifique se a chave está correta e ativada
const API_KEY = "c2293ea3016903f0049690c5542c64c0";

// Cidades escolhidas para buscar o clima
// Dhaka é a capital de Bangladesh e Damascus a capital da Síria
const cidades = ["São Paulo", "Damascus", "Dhaka"];

// Rota principal para obter os dados do clima das cidades
app.get("/clima", async (req, res) => {
    try {
        // Mapeia o array de cidades para um array de Promises (requisições)
        const promises = cidades.map(cidade => {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
                cidade
            )}&units=metric&appid=${API_KEY}&lang=pt_br`;
            return axios.get(url);
        });

        // Executa todas as requisições em paralelo e espera que todas terminem
        const respostas = await Promise.all(promises);

        // Processa as respostas para extrair apenas os dados necessários
        const resultados = respostas.map(resposta => {
            const dados = resposta.data;

            return {
                cidade: dados.name,
                temperatura_atual: `${dados.main.temp} °C`,
                temp_max: `${dados.main.temp_max} °C`,
                temp_min: `${dados.main.temp_min} °C`,
                vento: `${dados.wind.speed} m/s`,
                descricao: dados.weather[0].description,
            };
        });

        // Envia os dados como resposta JSON
        res.json(resultados);
        console.log("✅ Dados de todas as cidades enviados com sucesso!");

    } catch (error) {
        // Bloco de tratamento de erro
        console.error("❌ Erro ao buscar clima:", error.message);

        // Se o erro tiver uma resposta da API, exibe os detalhes
        if (error.response && error.response.data) {
            console.error("❌ Detalhes do erro da API:", error.response.data);
        }

        // Envia uma resposta de erro para o cliente
        res.status(500).json({ erro: "Não foi possível obter os dados do clima." });
    }
});

// Inicia o servidor e o faz escutar na porta definida
app.listen(PORT, () => {
    console.log(`✅ Servidor rodando em http://localhost:${PORT}/clima`);
    console.log("Acesse esta URL para obter os dados do clima.");
});