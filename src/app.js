const readline = require('node:readline/promises');
const { stdin: input, stdout: output } = require('node:process');

async function main() {
    const rl = readline.createInterface({ input, output });

    try {
        const city = await rl.question('Ingresa el nombre de una ciudad: ');

        if (!city.trim()) {
            console.log('Debes ingresar el nombre de una ciudad.');
            rl.close();
            return;
        }

        // 1. Obtener coordenadas de la ciudad
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=es&format=json`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            console.log(`No se encontró la ciudad "${city}".`);
            rl.close();
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // 2. Obtener la temperatura usando las coordenadas
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        const temp = weatherData.current.temperature_2m;
        const unit = weatherData.current_units.temperature_2m;

        // 3. Mostrar el resultado en consola
        console.log(`\nClima en ${name}, ${country}:`);
        console.log(`Temperatura actual: ${temp}${unit}`);

    } catch (error) {
        console.error('Ocurrió un error al consultar la API:', error.message);
    } finally {
        rl.close();
    }
}

main();