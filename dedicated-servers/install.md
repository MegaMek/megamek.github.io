---
layout: page
title: Server Installation
---

{% include server_nav.html %}

# Installation

**Notice: An easier method is now available through a [Dockerized](docker.html) version of MegaMek!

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

> If increasing the ram, adjust the start up script and replace the two
> instances of 768 with the amount of memory you want to allocate.
> Remember to leave at least 256M available for the system to function.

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

> We suggest calling the user `megamek` to keep it all the same as below.
> If you choose a different username, you'll need to make adjustments to
> the startup script replacing the user with what you chose as well as
> the `megamek` portion of the working directory.

## Server Requirements (recommended for most)

* Ubuntu 24.04 LTS
* OpenJDK 21 LTS
* 1 vCPU
* 1GB RAM
* 25G HDD
* A 64-bit server: Intel/AMD (`amd64`) or ARM (`arm64`)
* A 2 GB swap file on a 1GB server (the [server tools](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools) add one)
* A DNS name pointing at the server (for example `game.example.com`), if you want HTTPS and a saves page
* Ports 22 (SSH), 80 and 443 (web) and 2346 (the game) open, in your provider's firewall too.
  Port 2347 stays closed; only the server's own web server uses it.

### Before you begin

Make sure you have a non-privileged user created with sudo privileges and you
can login as said user. You do NOT want to run MegaMek as the `root` user for
security reasons. If not sure how to do this, follow this tutorial -
[Initial Server Setup with Ubuntu](https://www.digitalocean.com/community/tutorials/initial-server-setup-with-ubuntu).

### System Updates and Java

Before we even begin to get MegaMek setup, we need to make sure the server is
up to date with all of its patches and OpenJDK is installed. It's best to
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

For OpenJDK, it's another quick command:

```bash
# step 2
sudo apt install openjdk-21-jdk-headless
```

This will install OpenJDK 21 for headless systems. This basically means for
systems without a monitor attached.

If using the UFW firewall as mentioned in the above tutorial, it is important
that you open up the port for MegaMek to use otherwise you won't be able to
connect to the running server later.

```bash
# step 3
sudo ufw allow 2346
```

## Getting MegaMek

Since we don't have a GUI to click to download, we need to get a copy of the
archive directly from the [MegaMek](/installing_and_updating.html)
website. Navigate there in your favorite browser and copy the Linux URL from
the downloads page. You can choose either the MekHQ package OR the MegaMek
one. Both will have the same files for a dedicated server. We recommend
using the MekHQ package to avoid seeing the `client/server hash mismatch`
error in the logs. So long as the VERSION (ie: 0.51.01.15) matches on both, there
should be no issues.

To get it onto the server, we're going to use `wget` to have it download the
package.

```bash
# step 4
wget <URL of package>
```

From a fresh login, this will download it into your home directory. Once
downloaded, we need to decompress the archive.

> **tip** If unable to determine the filename, you can get the current
> listing with:
>
```bash
ls -lha
```
>
> This will return a listing of files and folders in the current directory.

For MekHQ 0.51.01.15:

```bash
# step 5
tar -zxf mekhq-0.51.01.15.tar.gz
```

To better understand what's going on, we are telling the `tar` command to

1. (z) decompress the compressed file,
2. (x) extract all files from the archive, and
3. (f) which file to extract from.

## Setting up for auto start on reboot

Now that we have MegaMek downloaded and ready to go, we need to get it setup to
start on system start. What we are about to do is

1. Create a symlink to a stable folder name so we don't have to touch system
files on each update.
2. Create the start up script to load MegaMek
3. Tell the system about the file.
4. Enable it for startup

First the symlink. This is so that when you update to a newer version, you
can stop the running instance, remove the old link, make a new one, and start
it up again without having to run any privileged commands or tell the system
something has changed. It'll `just work`.

Again, using MekHQ 0.51.01.15:

```bash
# step 6
ln -s mekhq-0.51.01.15 stable
```

This will create a link from the extracted location to a folder named `stable`
which we will use in our start up script.

For the startup script, we need to create what is known as a systemd service
file. This is how Ubuntu will know about MegaMek and to start it at system
startup.

```bash
# step 7
sudo nano /etc/systemd/system/megamek.service
```

Enter your password when prompted. This will open up the about to be created
`megamek.service` file in a place that SystemD will see it using the `nano`
test editor. Copy and paste below into the window, `Control+X` to save and
`Enter` until back to terminal:

```bash
[Unit]
# step 8
# 1
Description=MegaMek Dedicated Server

# 2
After=network.target

[Service]
# 3
Type=simple

# 4
User=megamek

# 5
WorkingDirectory=/home/megamek/stable

# 6
ExecStart=/usr/bin/java -Xms768m -Xmx768m -jar MegaMek.jar -dedicated -port 2346

# 7
Restart=always

[Install]
# 8
WantedBy=multi-user.target
```

What this does is:

1. gives it a name,
2. tells it to start after the network has started,
3. that it's a simple service (it really is),
4. run it as the `megamek` user,
5. inside the `stable` directory we linked above.
6. It'll run the instance using 768M of RAM on port 2346.
7. To always restart when it crashed, and
8. that it's to be setup for a default system state.

Now that we've added a systemD file, we need to let it know it's there.

```bash
# step 9
sudo systemctl daemon-reload
```

This will tell SystemD to reload all of the service files and check for changes.

To confirm it caught the new file...

```bash
# step 10
sudo systemctl status megamek.service
```

and you should see something similar to

```bash
● megamek.service - MegaMek Dedicated Server
     Loaded: loaded (/etc/systemd/system/megamek.service; disabled; vendor preset: enabled)
     Active: inactive (dead)
```

That's a good sign! Now we just need to enable it and start it with...

```bash
# step 11
sudo systemctl enable megamek.service
sudo systemctl start megamek.service
```

Now re-run the status command above and it should look something like...

```bash
● megamek.service - MegaMek Dedicated Server
     Loaded: loaded (/etc/systemd/system/megamek.service; enabled; vendor preset: enabled)
     Active: active (running) since Sun 2020-07-05 17:51:35 UTC; 5s ago
   Main PID: 36908 (java)
      Tasks: 16 (limit: 1137)
     Memory: 149.8M
     CGroup: /system.slice/megamek.service
             └─36908 /usr/bin/java -Xms768m -Xmx768m -jar MegaMek.jar -dedicated -port 2346

Jul 05 17:51:35 ghost-bear systemd[1]: Started MegaMek Dedicated Server.
```

Congratulations! You have your own server setup now using the stock MegaMek
package! You can get to it using the IP Address in the control panel using the
default port of 2346.

Now, if you haven't already, you should restart the server to make sure all the
patches have applied and that the server will load up on startup.

```bash
# step 12
sudo shutdown -r now
```

This will trigger the shutdown command with the reboot option and to do it now
vs scheduling it for later. If using DigitalOcean, in about 1 minute, the
server should be back up and running. Log back in and re-run the status command
to confirm.

## Looking After Your Server

The MegaMek Team runs its own servers with a few small scripts. They are in the
[server-tools](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools) folder of the Docker image repository, and they work on
a server set up with this guide. Each script says what it will do, stops with
"Nothing was changed" if something is not as expected. Most are safe to run again; the two
upgrade scripts reboot the server each time, so run those only as part of an upgrade.

**Know what they share before you run them, and tell your players:**

* `save-backup.sh` makes **every saved game public** at `https://<your server>/backup/`. Anyone
  can download them, with no login. A save holds the whole game. MegaMek also saves by itself at the
  start of every round, and those autosaves are public too, so **in a double-blind game anyone can
  see the hidden units while it is being played.**
* certbot sends your server's name and your email to **Let's Encrypt**.
* `daily-upkeep.sh` **deletes saves for good** once they have been in `archive/` for 90 days, and
  restarts MegaMek daily at 09:00 UTC when nobody is connected.
* Nothing registers your server with megamek.org.

The full list, and how to turn each one off, is in
[What these scripts set up and share](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools#what-these-scripts-set-up-and-share)
and [Opting out](https://github.com/MegaMek/megamek-docker-image/tree/master/server-tools#opting-out).
To keep saves across updates without sharing them, skip `save-backup.sh` and follow the shared
folder steps on the [Update](update.html) page by hand.

Download a script to your home folder with `wget`, then run it as shown:

```bash
wget https://raw.githubusercontent.com/MegaMek/megamek-docker-image/master/server-tools/save-backup.sh
```

### Keeping saves across updates

Players save a game with `/save <name>` in chat, and the server writes an
autosave each round. Those saves go into the `savegames` folder of the version
that is running, so after an update they stay behind in the old folder.

`save-backup.sh` moves them into one folder, `/srv/megamek/savegames`, that
every version shares. Saves from older versions go into `archive/<version>`. It
also lists the saves on a web page at `https://<your server's name>/backup/`,
turns on HTTPS, and moves saves older than 30 days into `archive/` each night.

```bash
bash save-backup.sh game.example.com
```

Your server's name must already point at the server in DNS. The script installs
nginx and certbot, and certbot asks for an email address and for you to accept
the Let's Encrypt terms. The script restarts MegaMek once. It checks first and
stops if anyone is connected.

After that, every update needs one extra line. See the [Update](update.html) page.

### A nicer saves page

`saves-page.sh` turns the plain `/backup/` listing into a page with a table of
saves. The download links stay the same.

```bash
bash saves-page.sh
```

### A daily restart when nobody is playing

`daily-upkeep.sh` restarts MegaMek once a day at 09:00 UTC, which is 4 AM in
the eastern US. It only restarts when nobody is connected. If someone is, it
checks again every 15 minutes for up to 3 hours, then skips that day. It also
deletes saves in `archive/` once they are 90 days old.

```bash
bash daily-upkeep.sh
```

To pick another time, edit `RESTART_TIME` at the top of the script and run it
again. The first player to join after a restart waits a few minutes while
MegaMek builds its unit list.

### Upgrading Ubuntu

Older servers may still run Ubuntu 20.04, which no longer gets free security
updates. Three scripts move a server up one release at a time, for example
20.04 to 22.04 to 24.04:

1. Take a snapshot of the server first (on DigitalOcean: the droplet, then
   **Backups & Snapshots**, then **Take Snapshot**). It is your undo button.
2. `sudo bash os-upgrade-1-prepare.sh` adds a swap file, installs all updates
   and reboots.
3. `sudo bash os-upgrade-2-release.sh` moves up one release and reboots. It
   takes about 20 minutes. Run it again for each further release.
4. `sudo bash os-upgrade-3-tidy.sh` finishes up.

Two things to know:

* On DigitalOcean the Ubuntu upgrader stops with "ubuntu-minimal could not be
  located", because it does not recognise DigitalOcean's package mirror. The
  second script switches to Ubuntu's own server first, so you do not have to.
* During an upgrade, new SSH logins can time out for a few minutes while the
  firewall packages are replaced. Your open session keeps working. Wait and try
  again.

Happy Hunting MekWarrior!
