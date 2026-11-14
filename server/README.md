# Wisp server for the Specter proxy

Scramjet runs in the browser, but its traffic goes through a **Wisp** WebSocket endpoint. GitHub Pages only serves static files, so this one small server has to run somewhere with WebSockets — a VPS, Render, Railway, Fly.io or Koyeb. This directory runs [wisp-server-python](https://github.com/MercuryWorkshop/wisp-server-python), the fastest Wisp implementation and the one the Scramjet authors recommend for production.

The site needs no build step and no Node server. Only this endpoint is separate.

## 1. Run it

### Docker (recommended)

```sh
cd server
docker compose up -d --build
```

That listens on `http://127.0.0.1:8080`; Wisp is available at `/wisp/`.

### Without Docker

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install wisp-python==0.9.0
python3 -m wisp.server --host 127.0.0.1 --port 8080
```

See `wisp.service` for a systemd unit and `nginx.conf.example` for TLS + WebSocket proxying. Wisp must be reached over `wss://` from an `https://` page; terminate TLS at nginx/Caddy and proxy `/wisp/` to this process.

## 2. Point the site at it

Open `index.html` and set:

```js
const DEFAULT_WISP_URL = 'wss://proxy.example.com/wisp/';
```

Leave the trailing slash. That value seeds `WISP_SERVERS`, becomes the default in the proxy settings, and disables the public-server auto-switch so your endpoint is not abandoned for a faster-looking public one. Visitors can still override it in **Proxy Settings → Server**.

`window.SITE_CONFIG.defaultWisp` works too, if you inject a config object before `index.html`'s scripts run.

## 3. Verify

```sh
# The HTTP side answers, and the WebSocket upgrade is accepted.
curl -i -N -H "Connection: Upgrade" \
     -H "Upgrade: websocket" \
     -H "Sec-WebSocket-Version: 13" \
     -H "Sec-WebSocket-Key: $(openssl rand -base64 16)" \
     https://proxy.example.com/wisp/
```

A `101 Switching Protocols` means nginx is forwarding the upgrade correctly. Then open the site, go to the Proxy tab, pass the sponsor break and load a page.

## Limits and hygiene

- Wisp proxies arbitrary TCP/UDP; do not expose it without rate limits if the host is public. `wisp-server-python` supports `--limits`, `--bandwidth`, `--connections` and `--window`; put them in the `ExecStart`/`command` line if you need them.
- Keep `--host 127.0.0.1` and let nginx terminate TLS. Do not publish port 8080 directly.
- The endpoint is intentionally separate from the static site: one cheap VPS can serve both, with nginx serving the repository root and proxying only `/wisp/`.

## Files

| File | Purpose |
| --- | --- |
| `Dockerfile` | Python image with `wisp-python` pinned |
| `docker-compose.yml` | Single-service compose file with restart policy |
| `wisp.service` | systemd unit for a venv install |
| `nginx.conf.example` | TLS reverse proxy with WebSocket upgrade for `/wisp/` |
