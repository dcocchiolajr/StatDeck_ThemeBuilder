/**
 * Weather Tile - StatDeck
 * Live weather from Open-Meteo with Geocoding
 */
class WeatherTile extends BaseTile {
    createElement() {
        super.createElement();
        this.element.classList.add('weather-tile');

        this.container = document.createElement('div');
        this.container.style.cssText = 'display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%;';

        this.iconElement = document.createElement('div');
        this.tempElement = document.createElement('div');
        this.tempElement.className = 'tile-value';
        this.descElement = document.createElement('div');
        this.descElement.className = 'tile-label';

        const lc = this.style.labelColor || 'var(--theme-text-secondary)';
        const vc = this.getValueColor() || 'var(--theme-secondary)';

        this.tempElement.style.setProperty('color', vc, 'important');
        this.tempElement.style.setProperty('text-shadow', `0 0 10px ${vc}`, 'important');
        this.descElement.style.setProperty('color', lc, 'important');
        this.descElement.style.setProperty('text-shadow', `0 0 8px ${lc}`, 'important');

        const weatherStyle = this.style.weatherStyle || 'standard';
        if (weatherStyle === 'minimal') {
            this.container.style.flexDirection = 'row';
            this.container.style.gap = '8px';
            this.iconElement.style.cssText = 'font-size: 2.2em; line-height: 1;';
            this.tempElement.style.cssText = 'font-size: 2.2em; font-weight: 800; line-height: 1;';
            this.descElement.style.display = 'none';
        } else {
            this.iconElement.style.cssText = 'font-size: 2.2em; line-height: 1; margin-bottom: 2px;';
            this.tempElement.style.cssText = 'font-size: 1.8em; font-weight: 800; line-height: 1;';
            this.descElement.style.cssText = 'font-size: 0.8em; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; text-align: center;';
        }

        this.container.appendChild(this.iconElement);
        this.container.appendChild(this.tempElement);
        this.container.appendChild(this.descElement);
        this.element.appendChild(this.container);

        this.iconElement.textContent = '⏳';
        this.tempElement.textContent = '--°';
        this.descElement.textContent = 'Loading...';

        this.fetchWeather();
        this.weatherInterval = setInterval(() => this.fetchWeather(), 15 * 60 * 1000);
    }

    async fetchWeather() {
        try {
            const zipCode = (this.tileConfig.config && this.tileConfig.config.zipCode) || '';
            let lat = 32.7357; 
            let lon = -97.1081;

            if (zipCode.trim() !== '') {
                // Convert Zip Code to Coordinates
                const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(zipCode)}&count=1`);
                const geoData = await geoRes.json();
                if (geoData.results && geoData.results.length > 0) {
                    lat = geoData.results[0].latitude;
                    lon = geoData.results[0].longitude;
                } else {
                    this.descElement.textContent = 'Invalid ZIP';
                    return;
                }
            }

            const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit`);
            const data = await res.json();
            if (data.current_weather) {
                this.tempElement.textContent = `${Math.round(data.current_weather.temperature)}°F`;
                this.updateWeatherDisplay(data.current_weather.weathercode);
            }
        } catch (e) {
            this.descElement.textContent = 'Offline';
        }
    }

    updateWeatherDisplay(code) {
        const conditions = { 
            0: ['☀️', 'Clear'], 1: ['⛅', 'Mostly Clear'], 2: ['⛅', 'Partly Cloudy'], 3: ['☁️', 'Overcast'], 
            45: ['🌫️', 'Fog'], 48: ['🌫️', 'Rime Fog'],
            51: ['🌧️', 'Light Drizzle'], 53: ['🌧️', 'Drizzle'], 55: ['🌧️', 'Heavy Drizzle'],
            61: ['🌧️', 'Light Rain'], 63: ['🌧️', 'Rain'], 65: ['🌧️', 'Heavy Rain'],
            71: ['❄️', 'Light Snow'], 73: ['❄️', 'Snow'], 75: ['❄️', 'Heavy Snow'],
            77: ['❄️', 'Snow Grains'], 80: ['🌦️', 'Light Showers'], 81: ['🌦️', 'Showers'], 82: ['🌧️', 'Heavy Showers'],
            85: ['❄️', 'Snow Showers'], 86: ['❄️', 'Heavy Snow Showers'],
            95: ['⛈️', 'Thunderstorm'], 96: ['⛈️', 'Storm/Hail'], 99: ['⛈️', 'Heavy Hail']
        };
        const [icon, desc] = conditions[code] || ['☁️', 'Cloudy'];
        this.iconElement.textContent = icon;
        this.descElement.textContent = desc;
    }

    destroy() { if (this.weatherInterval) clearInterval(this.weatherInterval); super.destroy(); }
}