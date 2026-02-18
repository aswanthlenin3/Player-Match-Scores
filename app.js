const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const app = express()
db = null
app.use(express.json())
const dbpath = path.join(__dirname, 'cricketMatchDetails.db')
const initdb = async (request, response) => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })
    app.listen(3000)
  } catch (e) {
    response.send(`Error DB ${e.message}`)
    process.exit(1)
  }
}
initdb()

app.get('/players/', async (request, response) => {
  const dbquery = `
    SELECT * FROM player_details 
    `
  const playerArray = await db.all(dbquery)
  response.send(
    playerArray.map(player => ({
      playerId: player.player_id,
      playerName: player.player_name,
    })),
  )
})

app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const dbquery = `
    SELECT * FROM player_details WHERE player_id = ${playerId}
    `
  const playerArray = await db.get(dbquery)
  response.send({
    playerId: playerArray.player_id,
    playerName: playerArray.player_name,
  })
})

app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const {playerName} = request.body
  const dbquery = `
    UPDATE player_details
    SET player_name = '${playerName}' WHERE player_id = ${playerId}
    `
  await db.run(dbquery)
  response.send('Player Details Updated')
})
app.get('/matches/:matchId/', async (request, response) => {
  const {matchId} = request.params
  const dbquery = `
    SELECT * FROM match_details WHERE match_id = ${matchId}
    `
  const matchW = await db.get(dbquery)
  response.send({
    matchId: matchW.match_id,
    match: matchW.match,
    year: matchW.year,
  })
})
app.get('/players/:playerId/matches', async (request, response) => {
  const {playerId} = request.params
  const dbquery = `
      SELECT match_details.match_id, match_details.match, match_details.year 
      FROM player_match_score 
      JOIN match_details ON player_match_score.match_id = match_details.match_id 
      WHERE player_match_score.player_id = ${playerId}
    `
  const matchesArray = await db.all(dbquery)
  response.send(
    matchesArray.map(match => ({
      matchId: match.match_id,
      match: match.match,
      year: match.year,
    })),
  )
})

app.get('/matches/:matchId/players', async (request, response) => {
  const {matchId} = request.params
  const dbquery = `
      SELECT player_details.player_id, player_details.player_name 
      FROM player_match_score 
      JOIN player_details ON player_match_score.player_id = player_details.player_id 
      WHERE player_match_score.match_id = ${matchId}
    `
  const playerArray = await db.all(dbquery)
  response.send(
    playerArray.map(player => ({
      playerId: player.player_id,
      playerName: player.player_name,
    })),
  )
})

app.get('/players/:playerId/playerScores', async (request, response) => {
  const {playerId} = request.params
  const dbquery = `
        SELECT 
          player_details.player_id, 
          player_details.player_name, 
          SUM(player_match_score.score) AS totalScore, 
          SUM(player_match_score.fours) AS totalFours, 
          SUM(player_match_score.sixes) AS totalSixes 
        FROM player_details 
        JOIN player_match_score ON player_details.player_id = player_match_score.player_id 
        WHERE player_details.player_id = ${playerId}
      `
  const playerStats = await db.get(dbquery)
  response.send({
    playerId: playerStats.player_id,
    playerName: playerStats.player_name,
    totalScore: playerStats.totalScore,
    totalFours: playerStats.totalFours,
    totalSixes: playerStats.totalSixes,
  })
})

module.exports = app
