@echo off
REM This batch file helps you manage the YouTube playlist for Rumi's Phone UI.

REM --- Option 1: Manage the actual YouTube playlist online ---
REM This command will open the YouTube playlist in your default web browser.
REM You can then add, remove, or reorder videos directly on YouTube.
REM Changes made on YouTube will automatically reflect in Rumi's Phone UI
REM as long as the playlist ID in the code remains the same.
start "" "https://youtube.com/playlist?list=PLPohdohAFbFxF7gn7HO6PeaHa6C27As_R&si=nxz1KMTq2oNdsl0D"

echo.
echo Opened the YouTube playlist in your browser for online management.
echo.

REM --- Option 2: Change the embedded YouTube playlist in Rumi's Phone UI ---
REM If you want to embed a *different* YouTube playlist in the phone UI,
REM you need to edit the 'src/main.js' file.
echo To change the main embedded YouTube playlist:
echo   1. Open the file: c:\Users\User.JASONBANN\Desktop\KPDH - Copy (5)\Rumi's Phone\src\main.js
echo   2. Find the 'youtubeVideos' array.
echo   3. Locate the entry with "Full Playlist" and update its 'id' property
echo      to the ID of your desired YouTube playlist.
echo      Example: { title: "Full Playlist", id: "YOUR_NEW_PLAYLIST_ID", isPlaylist: true }
echo.

REM --- Option 3: Update the list of individual videos for selection ---
REM If you want to change the list of individual videos that appear below the player
REM for direct selection, you need to edit the 'src/main.js' file.
echo To update the list of individual videos for selection:
echo   1. Open the file: c:\Users\User.JASONBANN/Desktop\KPDH - Copy (5)\Rumi's Phone\src\main.js
echo   2. Find the 'youtubeVideos' array.
echo   3. Add, remove, or modify entries for individual videos (e.g., "Featured Track: Video 1").
echo      Make sure to use the correct YouTube video ID for each entry.
echo      Example: { title: "My Awesome Video", id: "VIDEO_ID_HERE", isPlaylist: false }
echo.

pause