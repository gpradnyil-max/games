# 🎡 Spinning Wheel Game

A fun multiplayer spinning wheel game for kids! Built with Node.js and designed with an Apple-inspired UI.

## Features

- 🎮 **Multiplayer Support**: Play with 2-3 players
- 🎯 **Configurable Chances**: Choose 3, 5, 7, or 10 spins per player
- 🃏 **Card Categories**: Numbers are categorized as playing cards (King, Queen, Jack, Ace, etc.)
- 🅰️ **Ace Bonus**: Special Ace card worth 150 bonus points!
- 🔀 **Random Turn Order**: Any player can go next - unpredictable and fair!
- 🎉 **Party Popper Animation**: Celebrate wins with confetti!
- ❄️ **Snowfall Effect**: Beautiful snowfall when declaring the winner!
- 🎺 **Victory Trumpet**: Fanfare sound when the winner is announced!
- 😢 **Rare Zero**: Adds excitement with a chance of getting 0
- 📊 **Live Scoreboard**: Track scores and standings in real-time
- 🌓 **Theme Selector**: Switch between Dark and Light themes
- 📱 **Responsive Design**: Works beautifully on all devices

## Card Categories

| Score | Card |
|-------|------|
| 150 | Ace 🅰️ (BONUS!) |
| 100 | King 🤴 |
| 90 | Queen 👸 |
| 80 | Jack 🎴 |
| 70 | Seven 7️⃣ |
| 60 | Six 6️⃣ |
| 50 | Five 5️⃣ |
| 40 | Four 4️⃣ |
| 30 | Three 3️⃣ |
| 10-20 | Two 2️⃣ |
| 0 | Joker 🃏 (Watch out!) |

## Local Development

### Prerequisites
- Node.js 18 or higher
- npm

### Installation

```bash
# Navigate to the project directory
cd spinning-wheel

# Install dependencies
npm install

# Start the server
npm start
```

Open your browser and go to `http://localhost:8080`

## Docker Deployment

### Build and run locally with Docker

```bash
# Build the Docker image
docker build -t spinning-wheel-game .

# Run the container
docker run -p 8080:8080 spinning-wheel-game
```

## Deploy to Google Cloud Run

### Prerequisites
- Google Cloud SDK installed
- A Google Cloud project with billing enabled
- Cloud Build and Cloud Run APIs enabled

### Quick Deploy

```bash
# Set your project ID
export PROJECT_ID=your-project-id

# Submit to Cloud Build (builds and deploys automatically)
gcloud builds submit --config cloudbuild.yaml --project $PROJECT_ID
```

### Manual Deploy

```bash
# Build the image
gcloud builds submit --tag gcr.io/$PROJECT_ID/spinning-wheel-game

# Deploy to Cloud Run
gcloud run deploy spinning-wheel-game \
  --image gcr.io/$PROJECT_ID/spinning-wheel-game \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 8080 | Server port |
| NODE_ENV | production | Environment mode |

## Project Structure

```
spinning-wheel/
├── server.js           # Express server
├── package.json        # Dependencies
├── Dockerfile          # Docker configuration
├── cloudbuild.yaml     # Cloud Build configuration
├── .dockerignore       # Docker ignore file
├── .gitignore          # Git ignore file
├── README.md           # This file
└── public/
    ├── index.html      # Main HTML
    ├── styles.css      # Apple-inspired styles
    └── script.js       # Game logic
```

## How to Play

1. **Setup**: Enter player names and choose the number of chances
2. **Spin**: Click the "SPIN THE WHEEL" button
3. **Score**: Get points based on where the wheel stops
4. **Win**: The player with the highest score wins!

## Tips for Kids

- 🎯 The King (100) is the highest score!
- 😢 Watch out for the Joker (0) - it's rare but tricky!
- 🏆 Keep an eye on the scoreboard to see who's winning!

## License

MIT License - Feel free to use and modify for personal use!

---

Made with ❤️ for family fun time!
