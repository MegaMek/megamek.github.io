---
layout: page
title: Docker Installation
---

{% include server_nav.html %}

# Docker Installation

**Note: The official MegaMek Docker images have Sentry error reporting turned ON.** It sends crash
reports to the MegaMek team. To turn it off, build your own image (see
[Building Your Own Image](#building-your-own-image) below).

These are basic instructions for getting a dedicated server up and running
using a hosting provider. Does NOT require adjusting your own router or
firewall settings. These are at a basic to intermediate level. **Familiarity
with SSH and the shell are imperative! Do *NOT* use a web based console for
this tutorial.**

We'll be using DigitalOcean as a basis for this. They have a large collection
of tutorials on setting up a server. They can be used with other providers
as well.

For this tutorial, we'll be using their second-cheapest droplet to setup an 
instance on which is $6/mo USD as of this writing. This will allow us to 
dedicate 768M of ram to MegaMek which should be more than enough for most 
games and scenarios. If you need more, upgrading to the $12/mo USD instance 
is a few clicks and the settings can be adjusted to give MegaMek 1536M of 
ram instead. In our testing, that was overkill.

To set up an account, go to [DigitalOcean](https://digitalocean.com).

> If using DigitalOcean, the initial survey can be a bit daunting. Most is for
> their internal CRM to help them figure out how people are using their
> services. We've suggested people fill in `self hosted game server` in for
> `What is the project?` (or however it's phrased).

If unfamiliar with initial server setup, please check out
[Initial Server Setup with Ubuntu](https://www.digitalocean.com/community/tutorials/initial-server-setup-with-ubuntu)
for setting up the initial user that we'll be using for MegaMek.

After you've done the initial server setup, follow along using the created
user.

> We suggest calling the user `megamek`.

## Server Requirements (recommended for most)

* Ubuntu 24.04 LTS (the scripts below are tested on it; other Linux systems are not supported by them)
* 1 vCPU
* 1GB RAM
* 25G HDD
* A 64-bit server: Intel/AMD (`amd64`) or ARM (`arm64`)
* A 2 GB swap file on a 1GB server (the [server tools](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools) add one)
* A DNS name pointing at the server (for example `game.example.com`), if you want HTTPS and a saves page
* Ports 22 (SSH), 80 and 443 (web) and 2346 (the game) open, in your provider's firewall too.
  Port 2347 stays closed; only the server's own web server uses it.

> **Prefer one command?** On a brand-new server, [Quick setup on a new server](#quick-setup-on-a-new-server)
> below does all of this guide, plus HTTPS, a saves page and a daily restart, in three steps.

### Before you begin

Make sure you have a non-privileged user created with sudo privileges and you
can login as said user. You do NOT want to run MegaMek as the `root` user for
security reasons. If not sure how to do this, follow this tutorial -
[Initial Server Setup with Ubuntu](https://www.digitalocean.com/community/tutorials/initial-server-setup-with-ubuntu).

### System Updates and Docker

Before we even begin to get MegaMek setup, we need to make sure the server is
up to date with all of its patches and Docker is installed. It's best to
log in via the created user vs root for security reasons.

First update all the software with the following command. It's all in one line
to chain 3 commands together.

```bash
# step 1
sudo apt update && sudo apt upgrade -y && sudo apt dist-upgrade -y
```

This will update the software list, upgrade already installed packages, and
upgrade the kernel if needed. A reboot is recommended after this but can wait
until after everything else has been setup.

For Docker, it's several steps that are being copied from the official documentation.

```bash
# step 2
for pkg in docker.io docker-doc docker-compose docker-compose-v2 podman-docker containerd runc; do sudo apt-get remove $pkg; done
sudo apt-get update
sudo apt-get install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

These are a lot of steps, I know. In order, the first command removes any existing install on the current system. On a
fresh setup they should not exist but this is precautionary to prevent any conflicts. The next several lines ensures
the package cache is current, local certificates (used for ensuring secure communication), and curl (command line tool
for getting files and webpages) are installed. The next 3 lines sets ups a place for storing signing keys used to verify
packages (don't want unauthorized packages compromising our systems now), downloads Docker's public key, and makes it
readable by all.

The next line adds a package source, with the signing key, for our server architecture (Intel/Arm) to the package manager
so we can easily install and update docker packages. The last 2 lines updates the cache of packages and installs the various
Docker utilities.

Once all are installed, run `sudo systemctl enable docker` to ensure the Docker Engine boots up upon server startup.

### Permissions

Once Docker is installed, you need to make sure you can access it without being root. This is simple as

```bash
sudo usermod -aG docker <username>
```

then log out then back in for it to take effect. At this point, run `docker ps` to see that there are no containers running.
This is just a final test to ensure Docker is up and running.

## Getting MegaMek

The MegaMek team publishes official images to the GitHub Container Registry. No account is needed, as the images
are public. They work on both Intel/AMD (amd64) and Arm (arm64) servers.

```bash
# step 3
docker pull ghcr.io/megamek/megamek:latest
```

This pulls the newest stable release. Replace the text after the `:` with the tag you want:

| Tag | What you get |
|-----|--------------|
| `latest` or `core` | The newest Core (stable) release |
| `experimental` | The newest Experimental release |
| A version, such as `v0.51.01.15` | That exact release. Every release has its own tag |

`experimental` can be older than `latest`: once a Core release comes out, it is
newer than the last Experimental one. For a public server, use a version tag.

**Your server and your players must run the same MegaMek version.** For a long-running game, use a version tag
so the server does not move to a new release before your players do. The list of tags is on the
[package page](https://github.com/MegaMek/megamek-docker-image/pkgs/container/megamek).

New images are built within a few hours of each MegaMek release. The current images are also rebuilt every week
to pick up Java and Ubuntu security fixes.

## Creating and Running the Container

Once the image is pulled, start the server with:

```bash
docker run -d --restart unless-stopped -p 2346:2346 -e JAVA_TOOL_OPTIONS=-Xmx768m --name megamek ghcr.io/megamek/megamek:latest
```

This starts the server, restarts it by itself after a reboot, opens port 2346 to the public, and gives the
container the name `megamek` so it is easy to update later.

`-e JAVA_TOOL_OPTIONS=-Xmx768m` lets MegaMek use up to 768M of memory. Without it, Java only uses a quarter of
the server's memory, which is 256M on a 1GB server. On a 2GB server, use `-Xmx1536m` instead.

## Updating the Container

With the `latest`, `core` or `experimental` tags, updating takes 5 commands and a few seconds.

These pull the newest image, stop the running container, remove it so you start clean, start a new one from the
new image, then delete the old image to free up disk space.

```bash
docker pull ghcr.io/megamek/megamek:latest
docker stop megamek
docker container rm megamek
docker run -d --restart unless-stopped -p 2346:2346 -e JAVA_TOOL_OPTIONS=-Xmx768m --name megamek ghcr.io/megamek/megamek:latest
docker image prune -f
```

If you use a version tag, put the new version in both the `docker pull` and the `docker run` lines.

## Custom User Data on Docker

To use your own maps, meks and other custom files, keep them in a folder on the server and add it to the
`docker run` command (both when you first start the container and when you update it).

Add `-v <path to userdata folder>:/app/userdata` to the command. So if you created a `customs` folder in your
home folder, the command would be:

```bash
docker run -d --restart unless-stopped -p 2346:2346 -e JAVA_TOOL_OPTIONS=-Xmx768m -v ~/customs:/app/userdata --name megamek ghcr.io/megamek/megamek:latest
```

## Keeping Saved Games

Players save a game with `/save <name>` in chat, and the server writes an
autosave each round. Both go to `/app/savegames` inside the container. When the
container is removed, for example to update it, those saves go with it.

To keep them, store them in a folder on the server. The server runs as user 999
inside the container, so that user must own the folder:

```bash
sudo mkdir -p /srv/megamek/savegames
sudo chown 999:999 /srv/megamek/savegames
```

On the server, 999 may show as another name, such as `systemd-coredump`. That
is expected.

### The full run line

This is the command the MegaMek Team uses. It pins a version, keeps saves and
custom files on the server, gives MegaMek 768M of memory and restarts it after
a reboot:

```bash
docker run -d --name megamek --restart unless-stopped \
  -p 2346:2346 \
  -e JAVA_TOOL_OPTIONS="-Xms768m -Xmx768m" \
  -v /srv/megamek/savegames:/app/savegames \
  -v /srv/megamek/userdata:/app/userdata \
  -v /srv/megamek/logs:/app/logs \
  ghcr.io/megamek/megamek:v0.51.01.15
```

Make the `userdata` and `logs` folders the same way as `savegames`. MegaMek's
log is then in `/srv/megamek/logs/megamek.log`. To update, stop and remove the
container as above, then run the same line with the new version.

Ubuntu installs security updates by itself, and an update to Docker restarts
every container, which ends any game in progress. Turn on Docker's
live-restore once, and MegaMek keeps running through those updates:

```bash
echo '{ "live-restore": true }' | sudo tee /etc/docker/daemon.json
sudo systemctl reload docker
```

If `/etc/docker/daemon.json` already exists, add the `"live-restore": true`
line to it by hand instead.

### Scripts for running a server

The [server-tools](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools) folder of the Docker image repository has the
scripts the MegaMek Team uses: a web page that lists the saves, a daily restart
when nobody is connected, Ubuntu upgrades, and moving a server from the
[Installation](install.html) setup to Docker. Its README says which to run and
in what order.

## Quick setup on a new server

On a fresh Ubuntu 24.04 server with nothing MegaMek on it, three scripts set up
everything the MegaMek Team's own servers have:

* MegaMek in Docker on the version you choose, with saves, custom data and logs
  kept on the server, a restart after a reboot, and live-restore
* HTTPS, and a page that lists the saves at `https://<your server's name>/backup/`
* a `/status` address the MegaMek websites can read (it answers once MegaMek
  has the `-statusport` option)
* the firewall, a daily restart when nobody is playing, and nightly jobs that
  archive saves at 30 days and delete them at 90

Check the requirements above first: your server's name must already point at
it in DNS, and ports 80, 443 and 2346 must be open. Log in as your sudo user,
then download the three scripts:

```bash
for script in docker-new-server.sh saves-page.sh daily-upkeep.sh; do
  wget https://raw.githubusercontent.com/MegaMek/megamek-docker-image/master/server-tools/$script
done
```

Run them in this order, putting in your server's name and the version your
players use:

```bash
sudo bash docker-new-server.sh game.example.com ghcr.io/megamek/megamek:v0.51.01.15
bash saves-page.sh
bash daily-upkeep.sh
```

The first one asks for your sudo password, then certbot asks for an email
address, for you to accept the Let's Encrypt terms, and whether to redirect web
traffic to HTTPS (pick redirect). Each script stops with "Nothing was changed"
if something is not as expected, and all three are safe to run again.

For more memory, put `MEMORY=` in front: `sudo MEMORY=1536m bash
docker-new-server.sh ...`. To move to a new MegaMek version later, stop and
remove the container (`sudo docker rm -f megamek`), then start it again with
[the full run line](#the-full-run-line) and the new version, which keeps the
same folders.

### What this sets up and shares

Know this before you run the scripts, and tell your players:

* **Every saved game is public.** Anyone can download them from
  `https://<your server>/backup/`, with no login. A save holds the whole game:
  the units, the map, where everything stands, and any names players typed.
  MegaMek also saves by itself at the start of every round, and those
  autosaves are public too. **So in a double-blind game, anyone can see the
  hidden units while it is being played.**
* **The status page** at `https://<your server>/status` shows the MegaMek
  version, whether a game is in the lobby or running, the round and phase, how
  many players, bots and observers are on, and whether there is a password. It
  never shows names or addresses. Anyone can read it, and the megamek.org and
  megamek.games pages may read it from a player's browser to show who is
  playing. It only answers once MegaMek runs with the `-statusport` option.
* **Let's Encrypt** gets your server's name and the email you give certbot.
  **The official image sends crash reports (Sentry) to the MegaMek team.**
  Nothing registers your server with megamek.org.
* **Saves are deleted for good** once they have been in `archive/` for 90 days,
  and MegaMek restarts daily at 09:00 UTC when nobody is connected.

The full list, down to every file and package added, is in
[What these scripts set up and share](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools#what-these-scripts-set-up-and-share).

### Opting out

Put these in front of the first command to leave things out:

```bash
sudo NO_STATUS=1 NO_PUBLIC_SAVES=1 bash docker-new-server.sh game.example.com ghcr.io/megamek/megamek:v0.51.01.15
```

* `NO_STATUS=1`: no status page, and port 2347 is not used at all.
* `NO_PUBLIC_SAVES=1`: saves stay on the server, with no public list. Skip
  `saves-page.sh`.
* Skip `daily-upkeep.sh` for no daily restart, and to keep archived saves
  instead of deleting them at 90 days.
* No crash reports: [build your own image](#building-your-own-image) with
  Sentry turned off.

To turn any of these off on a server that is already set up, or to give
Let's Encrypt no email, see
[Opting out](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools#opting-out).

Congratulations! You have your own server setup now using the stock MegaMek
package! You can get to it using the IP Address in the control panel using the
default port of 2346.

Now, if you haven't already, you should restart the server to make sure all the
patches have applied and that the server will load up on startup.

```bash
# step 4
sudo shutdown -r now
```

This will trigger the shutdown command with the reboot option and to do it now
vs scheduling it for later. If using DigitalOcean, in about 1 minute, the
server should be back up and running. Log back in and re-run the status command
to confirm.

Happy Hunting MekWarrior!

## Building Your Own Image

The Dockerfile and build steps are in the
[megamek-docker-image](https://github.com/MegaMek/megamek-docker-image) repository. Building your own lets you
turn Sentry off:

```bash
git clone https://github.com/MegaMek/megamek-docker-image.git
cd megamek-docker-image
docker build --build-arg MM_VERSION=0.51.01.15 --build-arg SENTRY_ENABLED=false --tag megamek:0.51.01.15 .
```

Set `MM_VERSION` to the release you want, without the leading `v`. Then use `megamek:0.51.01.15` in place of
`ghcr.io/megamek/megamek:latest` in the commands above.
