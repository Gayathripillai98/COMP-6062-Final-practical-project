const weatherCodes = {
  0: "Clear sky",
  1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Fog", 48: "Icy fog",
  51: "Light drizzle", 53: "Moderate drizzle", 55: "Dense drizzle",
  61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
  71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
  77: "Snow grains",
  80: "Slight showers", 81: "Moderate showers", 82: "Violent showers",
  85: "Slight snow showers", 86: "Heavy snow showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Thunderstorm with heavy hail"
};

const app = Vue.createApp({
  data() {
    return {
      user: {
        name: "",
        age: "",
        avatar: "",
      },
      weatherForecast: {
        city: "London",
        province: "Ontario",
        country: "Canada",
      },
      weather: {
        temperature: "",
        wind: "",
        description: "",
      },
      dictData: {
        word: "Dog",
      },
      dictionary: {
        word: "",
        phonetic: "",
        definition: "",
      },
    };
  },

  created() {
    this.getUserData();
    this.getWeatherData();
    this.getDictData();
  },

  methods: {

    getUserData() {
      fetch('https://randomuser.me/api/')
        .then(response => {
          if (response.ok) {
            return response.json();
          } else {
            console.log('An error occured. Please try again.');
          }
        })
        .then(data => {
          this.user.name   = `${data.results[0].name.first} ${data.results[0].name.last}`;
          this.user.age    = data.results[0].dob.age;
          this.user.avatar = data.results[0].picture.thumbnail;
        })
        .catch(error => {
          console.log(error);
        });
    },

    getWeatherData() {

      const location = `${this.weatherForecast.city}+${this.weatherForecast.province}+${this.weatherForecast.country}`;

      fetch(`https://nominatim.openstreetmap.org/search?addressdetails=1&q=${location}&format=jsonv2&limit=1`)
        .then((response) => response.json())
        .then((data) => {
          const lat = data[0].lat;
          const lon = data[0].lon;

          return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,weather_code,wind_speed_10m`);
        })
        .then((response) => response.json())
        .then((data) => {

          const currentHour = new Date().getHours();

          this.weather.temperature = data.hourly.temperature_2m[currentHour];
          this.weather.wind        = data.hourly.wind_speed_10m[currentHour];
          this.weather.description = weatherCodes[data.hourly.weather_code[currentHour]] || "Unknown";
        })
        .catch((error) => {
          console.log("Weather API error:", error);
        });
    },

    getDictData() {
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${this.dictData.word}`)
        .then((response) => response.json())
        .then((data) => {
          this.dictionary.word       = data[0].word;
          this.dictionary.phonetic   = data[0].phonetic;
          this.dictionary.definition = data[0].meanings[0].definitions[0].definition;
        })
        .catch((error) => {
          console.log("Dictionary API error:", error);
        });
    },

  }
});

app.mount('#app');