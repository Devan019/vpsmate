# VPSMate

Deploy Docker apps with automatic HTTPS and Nginx configuration.

## Features

- Automatic Nginx reverse proxy
- Automatic SSL via Certbot
- Docker application support
- Ubuntu VPS support
- Domain validation
- HTTPS redirect

---

## Requirements

- Ubuntu VPS
- Docker
- Public domain
- Open ports 80 and 443

---

## Usage

```bash
npx vpsmate init
```

---

## Example

```bash
✔ Enter your domain: api.example.com
✔ Enter your app port: 3000
✔ Enter your email for SSL: test@example.com

✔ Nginx reverse proxy configured
✔ HTTPS enabled successfully
```

---

## Development

```bash
npm install
npm run dev -- init --dev
```

---

## License

Licensed under the MIT License. See [LICENSE](./LICENSE) for more information.