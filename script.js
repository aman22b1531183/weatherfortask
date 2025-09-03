// Weather App JavaScript
class WeatherApp {
    constructor() {
        this.apiKey = 'YOUR_API_KEY'; // Replace with your OpenWeatherMap API key
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
        
        // DOM elements
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.locationBtn = document.getElementById('locationBtn');
        this.weatherContainer = document.getElementById('weatherContainer');
        this.loading = document.getElementById('loading');
        this.weatherInfo = document.getElementById('weatherInfo');
        this.error = document.getElementById('error');
        
        // Weather info elements
        this.cityName = document.getElementById('cityName');
        this.country = document.getElementById('country');
        this.temperature = document.getElementById('temperature');
        this.description = document.getElementById('description');
        this.weatherIcon = document.getElementById('weatherIcon');
        this.feelsLike = document.getElementById('feelsLike');
        this.humidity = document.getElementById('humidity');
        this.windSpeed = document.getElementById('windSpeed');
        this.visibility = document.getElementById('visibility');
        this.pressure = document.getElementById('pressure');
        this.uvIndex = document.getElementById('uvIndex');
        this.errorMessage = document.getElementById('errorMessage');
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.showLoading();
        
        // Try to get weather for user's location on page load
        this.getUserLocation();
    }
    
    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.searchWeather());
        this.locationBtn.addEventListener('click', () => this.getUserLocation());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchWeather();
            }
        });
    }
    
    async getUserLocation() {
        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by your browser');
            return;
        }
        
        try {
            const position = await this.getCurrentPosition();
            const { latitude, longitude } = position.coords;
            await this.getWeatherByCoords(latitude, longitude);
        } catch (error) {
            console.error('Error getting location:', error);
            this.showError('Unable to get your location. Please search for a city manually.');
        }
    }
    
    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 60000
            });
        });
    }
    
    async searchWeather() {
        const city = this.cityInput.value.trim();
        if (!city) {
            this.showError('Please enter a city name');
            return;
        }
        
        try {
            await this.getWeatherByCity(city);
        } catch (error) {
            console.error('Error searching weather:', error);
            this.showError('City not found. Please check the spelling and try again.');
        }
    }
    
    async getWeatherByCity(city) {
        this.showLoading();
        
        try {
            // Get current weather
            const weatherResponse = await fetch(
                `${this.baseUrl}/weather?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`
            );
            
            if (!weatherResponse.ok) {
                throw new Error('City not found');
            }
            
            const weatherData = await weatherResponse.json();
            
            // Get UV index
            const uvResponse = await fetch(
                `${this.baseUrl}/uvi?lat=${weatherData.coord.lat}&lon=${weatherData.coord.lon}&appid=${this.apiKey}`
            );
            
            let uvData = null;
            if (uvResponse.ok) {
                uvData = await uvResponse.json();
            }
            
            this.displayWeather(weatherData, uvData);
        } catch (error) {
            throw error;
        }
    }
    
    async getWeatherByCoords(lat, lon) {
        this.showLoading();
        
        try {
            // Get current weather
            const weatherResponse = await fetch(
                `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`
            );
            
            if (!weatherResponse.ok) {
                throw new Error('Unable to fetch weather data');
            }
            
            const weatherData = await weatherResponse.json();
            
            // Get UV index
            const uvResponse = await fetch(
                `${this.baseUrl}/uvi?lat=${lat}&lon=${lon}&appid=${this.apiKey}`
            );
            
            let uvData = null;
            if (uvResponse.ok) {
                uvData = await uvResponse.json();
            }
            
            this.displayWeather(weatherData, uvData);
        } catch (error) {
            throw error;
        }
    }
    
    displayWeather(weatherData, uvData) {
        // Update location
        this.cityName.textContent = weatherData.name;
        this.country.textContent = weatherData.sys.country;
        
        // Update temperature and description
        this.temperature.textContent = `${Math.round(weatherData.main.temp)}°C`;
        this.description.textContent = weatherData.weather[0].description;
        
        // Update weather icon
        const iconCode = weatherData.weather[0].icon;
        this.weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
        this.weatherIcon.alt = weatherData.weather[0].description;
        
        // Update weather details
        this.feelsLike.textContent = `${Math.round(weatherData.main.feels_like)}°C`;
        this.humidity.textContent = `${weatherData.main.humidity}%`;
        this.windSpeed.textContent = `${Math.round(weatherData.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
        this.visibility.textContent = `${(weatherData.visibility / 1000).toFixed(1)} km`;
        this.pressure.textContent = `${weatherData.main.pressure} hPa`;
        
        // Update UV index
        if (uvData) {
            this.uvIndex.textContent = Math.round(uvData.value);
        } else {
            this.uvIndex.textContent = 'N/A';
        }
        
        this.showWeatherInfo();
    }
    
    showLoading() {
        this.loading.style.display = 'block';
        this.weatherInfo.style.display = 'none';
        this.error.style.display = 'none';
    }
    
    showWeatherInfo() {
        this.loading.style.display = 'none';
        this.weatherInfo.style.display = 'block';
        this.error.style.display = 'none';
    }
    
    showError(message) {
        this.loading.style.display = 'none';
        this.weatherInfo.style.display = 'none';
        this.error.style.display = 'block';
        this.errorMessage.textContent = message;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const weatherApp = new WeatherApp();
    
    // Add some helpful instructions for the user
    console.log('Weather App initialized!');
    console.log('To use this app:');
    console.log('1. Get a free API key from https://openweathermap.org/api');
    console.log('2. Replace "YOUR_API_KEY" in script.js with your actual API key');
    console.log('3. Open index.html in your browser');
}); 