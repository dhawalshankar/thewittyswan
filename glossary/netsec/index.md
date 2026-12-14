---
layout: default
title: Netsec Glossary
permalink: /glossary/netsec/
---

# netsec glossary

**DHCP** — the service that automatically gives devices on a network the
address and settings they need to communicate.

**DNS** — the internet's phonebook; turns a name like thewittyswan.space
into the numeric address computers actually use to find it.

**Firewall** — a checkpoint between networks that decides what traffic is
allowed through, and what gets turned away.

**Firmware** — software built into a device, such as a router, that controls
how it operates. Updates can fix bugs and known security weaknesses.

**Geolocation (IP-based)** — an estimate of the region associated with an
internet address. It can point to an ISP or proxy location, not a device's
exact physical or GPS location.

**Guest network** — a separate Wi-Fi network for visitors or less-trusted
devices, keeping them apart from devices on the main home network.

**HTTP** — a protocol browsers and servers use to exchange web requests and
responses. Plain HTTP does not encrypt that application data in transit.

**HTTPS** — HTTP carried inside TLS, which protects the connection with
encryption and helps verify the server's identity.

**IP address** — a numeric address used to identify a device or network
endpoint so internet traffic can be routed to it. A public IP usually
identifies a connection or gateway, not a person or precise location.

**LAN (Local Area Network)** — devices connected within a limited area, such as
a home, office, or campus network.

**NAT (Network Address Translation)** — a router function that lets multiple
devices with private network addresses share one or more public internet
addresses.

**Packet** — a small unit of data carried across a network, with information
that helps deliver it to the right destination.

**Packet capture** — recording network traffic so it can be examined for
addresses, protocols, timing, and—when not encrypted—application data.

**Port forwarding** — a router rule that sends selected incoming connections
to a particular device and port on a local network. Exposing a service this
way requires appropriate security and updates.

**Proxy** — an intermediary that makes a request to another service on behalf
of a user or device. A server may see the proxy's address rather than the
original device's address.

**SSID** — the name shown for a Wi-Fi network.

**TCP three-way handshake** — the SYN, SYN-ACK, and ACK exchange that
establishes a TCP connection before application data is sent.

**TCP segment** — a piece of application data carried by TCP. A larger
transfer is commonly split across multiple segments and reassembled by the
receiver.

**TLS** — the protocol that encrypts data in transit and authenticates a
server for connections such as HTTPS. Its handshake establishes the secure
connection before protected application data is exchanged.

**Tracking pixel** — a tiny remotely hosted image embedded in a message or
page. Loading it can tell the image host that a request occurred and may
reveal request metadata; proxies can change which network address is seen.

**URL redirect** — a response that tells a browser to request a different
address. Tracking services sometimes record a click before redirecting to the
final destination.

**WEP** — an obsolete Wi-Fi encryption standard with serious security
weaknesses; it should not be used to protect a network.

**VPN (Virtual Private Network)** — an encrypted tunnel from a device or
network to a VPN provider or another network. The destination service may see
the VPN exit address, rather than the user's usual public address.

**WPA passphrase** — the password a device uses to join a protected Wi-Fi
network. It is separate from the router's administrator password.

**WPA2 / WPA3** — generations of security standards used to protect Wi-Fi
networks. WPA3 is newer; WPA2 with AES remains a common secure option when
WPA3 is unavailable.

**WPS (Wi-Fi Protected Setup)** — a feature intended to make connecting
devices to Wi-Fi easier. Its convenience can introduce security weaknesses;
disable it if it is not needed.

**Wireshark** — a packet-analysis tool that captures and displays network
traffic for troubleshooting and learning. Encryption generally protects
application contents, even when some connection metadata remains visible.
