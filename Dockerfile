FROM nginx:1.27-alpine

# Serve the static DukaanMitra app on container port 80.
COPY index.html app.js /usr/share/nginx/html/

EXPOSE 80
