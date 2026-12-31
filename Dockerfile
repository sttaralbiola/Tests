# Keep the upstream FreeLLMAPI server, API routes, account system, and dashboard.
FROM ghcr.io/tashfeenahmed/freellmapi:main

# Add Sttar's responsive media-generation launcher to the existing Playground.
# The launcher uses the dashboard's authenticated media catalog and the
# server's existing /v1 image, video, and speech endpoints.
COPY sttar-media-workspace.js /app/client/dist/sttar-media-workspace.js
RUN sed -i 's#</body>#<script defer src="/sttar-media-workspace.js"></script></body>#' /app/client/dist/index.html
