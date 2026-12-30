# Run the store on your own server

The site runs in Docker on an Ubuntu or Debian server. Visitors reach it through a Cloudflare Tunnel, so no ports are opened and other websites on the server are not touched. The server checks GitHub every two minutes: **anything pushed to `main` goes live by itself**. If a new version fails, the old one keeps running.

## 1. Get two keys

**Cloudflare tunnel token**

1. Add `homeandhousefurnitures.co.za` to Cloudflare, then change the nameservers at your domain registrar to the two Cloudflare gives you.
2. In Cloudflare, open **Zero Trust > Networks > Tunnels**, create a tunnel of type **Cloudflared**, and copy the long token from the install command (it starts with `eyJ`). Do not run Cloudflare's install command.
3. Add a public hostname to the tunnel: your domain, service type **HTTP**, URL **web:3000**. Repeat for `www` if you want it. If Cloudflare says a DNS record already exists, delete the old A record for that name first.

**SMTP2GO API key**

1. In SMTP2GO, add your domain under **Sending > Verified Senders** and copy the three CNAME records into Cloudflare DNS. Set them to **DNS only** (grey cloud).
2. Create an API key under **Sending > API Keys** with permission to send email.

## 2. Install

Log in to the server as root and run:

```bash
curl -fsSL https://raw.githubusercontent.com/bothamaria169-code/homeandhousefurnitures.co.za/main/deploy/setup.sh | bash
```

It asks you to choose an admin password, then for each key, and stores them only on the server, in `/opt/homeandhouse/.env`. Run the same command again to change one.

## 3. Set up the store

Open `/admin` on your website and sign in with the password you chose. Shoppers see the sample products and a preview notice until you have saved **Settings** and are showing at least one product with your own photo.

## Back up

Products, photos, settings and messages live in one Docker volume, which updates do not touch. Copy it to a file:

```bash
docker run --rm -v homeandhouse_data:/data:ro -v /root:/backup alpine tar czf /backup/store-backup.tar.gz -C /data .
```

The file is `/root/store-backup.tar.gz`. It holds customer details, so keep it somewhere private.

## Useful commands

See whether everything is running:

```bash
docker ps --filter name=homeandhouse
```

See the last updates:

```bash
journalctl -u homeandhouse-deploy -n 50 --no-pager
```

Stop automatic updates:

```bash
systemctl disable --now homeandhouse-deploy.timer
```
