# nginx:alpine è multi-arch (amd64 + arm64): funziona sul Raspberry Pi 5 senza modifiche
FROM nginx:alpine

# nginx gira come utente nginx (101), senza root: il pid va in /tmp (l'unica cartella
# scrivibile del container) e la riga "user" non serve più.
# La configurazione ha un nome proprio: senza default.conf gli script di avvio dell'immagine
# non provano a modificarla (il container è in sola lettura).
RUN sed -i -e 's,^pid .*,pid /tmp/nginx.pid;,' -e '/^user /d' /etc/nginx/nginx.conf \
 && rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/natale.conf
COPY app/ /usr/share/nginx/html/

USER 101:101
EXPOSE 8080
