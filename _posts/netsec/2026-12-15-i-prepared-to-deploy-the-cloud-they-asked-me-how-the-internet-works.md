---
title: I Prepared to Deploy the Cloud. They Asked Me How the Internet Works.
date: 2026-12-21 16:00:00 +05:30
categories:
  - netsec
layout: post
---
Hello! I'm TheWittySwan, and this week I want to write about an interesting mismatch between what I prepared for and what an interview actually tested.

Recently, I appeared for a Cloud Administrator Intern interview at a Microsoft Solutions Partner.

I went in thinking about cloud infrastructure: deploying websites, provisioning virtual machines, configuring services, understanding Regions and Availability Zones, and working with consumption-based pricing models such as Pay-as-you-go.

I was comfortable discussing how I could take an application, provision the necessary infrastructure and get it running in the cloud.

But the interview went somewhere else.

The discussion revolved around firewalls, home routers, DHCP, DNS, NAT, IP addressing, TCP/IP and what actually happens when someone opens a website in a browser.

I knew the TCP three-way handshake. I could explain TLS. I understood the client-server model.

Yet I struggled to explain the complete journey of a device connecting to a network and accessing a service.

That made me realise something important:

**Deploying infrastructure and administering infrastructure are two different responsibilities.**

Knowing how to provision a cloud virtual machine does not automatically mean knowing how to troubleshoot its network connectivity, diagnose a DNS failure, configure firewall rules or investigate why a user cannot reach an application.

I had prepared to explain how I would build something in the cloud.

The interviewer wanted to understand whether I could keep it running.

And that is what this article is about.

---

## 1. What Actually Happens When You Type a Website Address?

One of the questions that caught me off guard was:

*What happens when you type a website address into an incognito browser tab and press Enter?*

I explained the client-server model, TCP three-way handshake and TLS handshake. But I realised that knowing individual concepts is not the same as explaining the complete sequence.

Let's break it down.

Suppose I type:

`https://www.example.com`

**Step 1: The browser processes the URL**

The browser identifies:

- Protocol: HTTPS
- Domain: www.example.com
- Port: 443 (the default HTTPS port)

Incognito mode does not change the networking process. It primarily changes how the browser handles local browsing data, such as history and cookies.

**Step 2: DNS resolution**

The browser needs the IP address associated with the domain name.

It checks available caches and, if necessary, queries a DNS resolver.

DNS stands for Domain Name System. It translates human-readable domain names into IP addresses.

**Step 3: Routing**

Once the destination IP is known, the operating system determines how to reach it using its routing table.

If the destination is outside the local network, the packet is generally sent to the default gateway, usually the home router.

**Step 4: TCP three-way handshake**

For HTTPS over TCP, a connection is established through three steps:

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server

    C->>S: SYN
    Note over C,S: Client requests a TCP connection
    S->>C: SYN-ACK
    Note over C,S: Server acknowledges and responds
    C->>S: ACK
    Note over C,S: TCP connection established
```

- SYN: The client requests a connection.
- SYN-ACK: The server acknowledges and responds.
- ACK: The client acknowledges the response.

This establishes the TCP connection.

**Step 5: TLS handshake**

Since the website uses HTTPS, the client and server establish a secure communication session using TLS.

The handshake involves:

- Negotiating supported cryptographic parameters.
- Authenticating the server through its digital certificate.
- Establishing shared session keys.
- Preparing encrypted communication.

TLS 1.3 is specified in RFC 8446.

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as Web Server

    B->>W: ClientHello
    W->>B: ServerHello
    W->>B: Encrypted Extensions
    W->>B: Certificate and CertificateVerify
    W->>B: Finished
    B->>W: Finished
    Note over B,W: Secure session established
```

**Step 6: HTTP request and response**

Now the browser can send an HTTP request over the secure connection.

For example:

```http
GET / HTTP/1.1
Host: www.example.com
```

The server processes the request and returns an HTTP response, which may contain HTML, CSS, JavaScript and other resources.

**Step 7: Browser rendering**

The browser processes the received resources and renders the webpage.

It may also make additional requests for images, fonts, scripts and other assets.

Here is the complete journey:

```mermaid
flowchart TD
    A["User enters URL"] --> B["Browser parses URL"]
    B --> C["Check browser and OS DNS cache"]
    C --> D["DNS resolution if needed"]
    D --> E["Destination IP identified"]
    E --> F["Routing table lookup"]
    F --> G["Reach destination network"]
    G --> H["TCP handshake"]
    H --> I["TLS handshake"]
    I --> J["HTTP request"]
    J --> K["HTTP response"]
    K --> L["Browser downloads resources"]
    L --> M["Render webpage"]

    style A fill:#dbeafe,stroke:#2563eb,color:#111827
    style M fill:#dcfce7,stroke:#16a34a,color:#111827
```

One important exception: HTTP/3 uses QUIC over UDP instead of TCP. So the TCP three-way handshake is not part of every HTTPS connection.

---

## 2. What Happens When You Open a Wi-Fi Router Dashboard?

The interviewer asked what happens when we open a Wi-Fi router dashboard, such as the administration panel of a Tenda router.

I initially thought about it as simply opening a webpage. But there is an important difference.

When you access a router's administration panel, you are usually communicating with a device inside your local network.

For example:

`http://192.168.0.1`

Let's understand the process.

**Step 1: Connect to the Wi-Fi network**

Your laptop or phone connects to the wireless network.

**Step 2: Obtain an IP address**

The router typically provides network configuration through DHCP.

Your device receives information such as:

- IP address
- Subnet mask
- Default gateway
- DNS server

For example:

```text
IP Address:       192.168.0.105
Subnet Mask:      255.255.255.0
Default Gateway:  192.168.0.1
DNS Server:       192.168.0.1
```

**Step 3: Access the router's local IP**

You enter `192.168.0.1` in your browser.

Your device recognises that this destination belongs to the local network.

If it does not already know the router's MAC address, it can use ARP to discover it.

**Step 4: Establish communication**

The browser communicates with the router's local administration service.

Depending on the router's configuration, this may use HTTP or HTTPS.

**Step 5: Authenticate**

The router presents an administration login page.

After successful authentication, you can access its configuration settings.

<img src="https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80" alt="Network router and wireless networking equipment" width="100%" height="auto" style="display:block;max-width:900px;width:100%;height:auto;object-fit:cover;border-radius:12px;margin:16px auto;" />

Typical settings include:

| Setting | Purpose |
|---|---|
| SSID | Wi-Fi network name |
| Wi-Fi Password | Secures wireless access |
| DHCP | Assigns IP addresses |
| Connected Devices | Displays connected clients |
| Guest Network | Creates a separate guest Wi-Fi |
| DNS | Configures DNS servers |
| Port Forwarding | Forwards incoming traffic to internal devices |
| Firewall | Applies network traffic rules |
| Firmware | Updates router software |

The local communication path can be represented like this:

```mermaid
flowchart TD
    A["Laptop or Phone"] --> B["Connects to Wi-Fi"]
    B --> C["Receives IP configuration through DHCP"]
    C --> D["Opens 192.168.0.1"]
    D --> E{"Is destination on local subnet?"}
    E -->|Yes| F["Resolve router MAC using ARP if needed"]
    E -->|No| G["Send traffic to default gateway"]
    F --> H["Connect to router admin service"]
    H --> I["HTTP or HTTPS"]
    I --> J["Login page"]
    J --> K["Authenticated dashboard"]

    style A fill:#dbeafe,stroke:#2563eb,color:#111827
    style K fill:#dcfce7,stroke:#16a34a,color:#111827
```

The important distinction is that accessing the router dashboard is local network communication. It does not require you to visit a public website.

---

## 3. DHCP and the DORA Process

The router dashboard question naturally brings us to DHCP.

DHCP stands for **Dynamic Host Configuration Protocol**.

It automatically assigns network configuration to devices so that they can communicate over an IP network.

Without DHCP, we would often need to configure IP addresses manually.

DHCP typically provides:

- IP address
- Subnet mask
- Default gateway
- DNS server
- Lease duration

The most important concept here is DORA.

DORA stands for Discover, Offer, Request and Acknowledge.

```mermaid
sequenceDiagram
    participant C as DHCP Client
    participant S as DHCP Server

    C->>S: DHCP Discover (Broadcast)
    S->>C: DHCP Offer
    C->>S: DHCP Request
    S->>C: DHCP Acknowledgement
    Note over C,S: Client receives network configuration
```

**1. Discover:** The client broadcasts a DHCP Discover message to find available DHCP servers.

**2. Offer:** The DHCP server offers an available IP address and configuration.

**3. Request:** The client requests the offered address.

**4. Acknowledge:** The server confirms the lease and provides the configuration.

DHCP generally uses UDP:

- Server: Port 67
- Client: Port 68

A useful Windows command to inspect your DHCP configuration is:

```powershell
ipconfig /all
```

To renew your DHCP lease:

```powershell
ipconfig /release
ipconfig /renew
```

---

## 4. Why 192.168.1.1 and Not 192.68.1.1?

The interviewer also asked me about the most common IP address used to access a home router.

I made a mistake here.

The address I was trying to recall was from the `192.168.x.x` range.

Common home router addresses include:

- `192.168.1.1`
- `192.168.0.1`
- `192.168.1.254`
- `10.0.0.1`

There is no universal default. It depends on the router manufacturer and network configuration.

But why does 192.168 matter?

Because it belongs to one of the three private IPv4 address ranges defined in RFC 1918.

RFC stands for **Request for Comments**.

RFCs are documents that describe internet standards, protocols, procedures and technical recommendations.

RFC 1918 defines three private IPv4 address blocks:

| Private Range | CIDR Notation |
|---|---|
| 10.0.0.0 – 10.255.255.255 | 10.0.0.0/8 |
| 172.16.0.0 – 172.31.255.255 | 172.16.0.0/12 |
| 192.168.0.0 – 192.168.255.255 | 192.168.0.0/16 |

These addresses are intended for private networks and are not directly routed across the public internet.

This is why you commonly see addresses such as `192.168.1.1` in homes, offices and local networks.

A few other RFCs worth knowing:

| RFC | Subject |
|---|---|
| RFC 791 | IPv4 |
| RFC 768 | UDP |
| RFC 9293 | TCP |
| RFC 1035 | DNS |
| RFC 1918 | Private IPv4 addresses |
| RFC 8446 | TLS 1.3 |

---

## 5. Firewalls — More Than Just Blocking Websites

Another question was about firewalls.

I was asked to explain what a firewall does and name firewall vendors other than Cisco and Tenda.

A firewall is a network security system that monitors and controls incoming and outgoing network traffic based on predefined security rules.

Think of it as a security checkpoint between networks or systems.

It decides which traffic should be allowed and which should be blocked.

There are different types of firewalls.

**1. Packet-filtering firewall**

Examines packet information such as source IP, destination IP, port and protocol.

**2. Stateful firewall**

Tracks active connections and makes decisions based on the state of network traffic.

**3. Proxy firewall**

Acts as an intermediary between clients and servers.

**4. Next-Generation Firewall (NGFW)**

Offers advanced capabilities such as application awareness, intrusion prevention and deeper traffic inspection.

Some well-known firewall vendors include:

<img src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80" alt="Close-up of electronic hardware and circuit components" width="100%" height="auto" style="display:block;max-width:900px;width:100%;height:auto;object-fit:cover;border-radius:12px;margin:16px auto;" />

- Palo Alto Networks
- Fortinet (FortiGate)
- Check Point
- Sophos
- Cisco

The interviewer mentioned another vendor whose name I could not recall confidently. Palo Alto Networks is one example worth knowing, but I cannot say that was necessarily the name he had in mind.

The bigger lesson was that knowing what a firewall does is only the beginning. In an administration role, you should also understand how to configure rules, inspect logs and troubleshoot blocked connections.

---

## 6. DHCP vs DNS vs NAT vs Firewall

These concepts are easy to confuse because they all appear in networking discussions.

But they perform different jobs.

| Technology | Primary Responsibility |
|---|---|
| DHCP | Assigns network configuration to devices |
| DNS | Resolves domain names into IP addresses |
| NAT | Translates network addresses |
| Firewall | Allows or blocks traffic based on security rules |
| Router | Connects different networks |
| Switch | Connects devices within a local network |
| ARP | Resolves an IPv4 address to a MAC address on a local network |

Let's take a simple example.

Imagine your laptop is connected to your home Wi-Fi.

1. DHCP gives your laptop an IP address.
2. DNS resolves the website's domain name.
3. The router forwards traffic towards the destination.
4. NAT may translate your private IP address to the public IP address.
5. A firewall evaluates whether the traffic is permitted.
6. ARP helps discover the local MAC address needed for communication.

Each technology has a different responsibility, but they work together.

```mermaid
flowchart TD
    A["Device joins network"] --> B["DHCP assigns IP configuration"]
    B --> C["User requests a domain"]
    C --> D["DNS resolves domain to IP"]
    D --> E["Routing selects next hop"]
    E --> F["Firewall evaluates traffic"]
    F --> G["NAT translates address if required"]
    G --> H["Traffic reaches destination"]

    style A fill:#dbeafe,stroke:#2563eb,color:#111827
    style H fill:#dcfce7,stroke:#16a34a,color:#111827
```

---

## 7. Networking Protocols Every Cloud Administrator Should Know

I also realised that I needed a much stronger understanding of common networking protocols and their ports.

Here is a reference table I have started revising.

| Protocol | Port | Purpose |
|---|---:|---|
| HTTP | 80 | Web communication |
| HTTPS | 443 | Secure web communication |
| DNS | 53 | Domain name resolution |
| DHCP | UDP 67/68 | Dynamic IP configuration |
| SSH | 22 | Secure remote access |
| FTP | TCP 20/21 | File transfer |
| SFTP | 22 | Secure file transfer over SSH |
| RDP | 3389 | Remote Desktop Protocol |
| SMTP | 25 | Sending email |
| IMAP | 143 | Receiving and managing email |
| IMAPS | 993 | Secure IMAP |
| POP3 | 110 | Retrieving email |
| NTP | UDP 123 | Time synchronisation |
| SNMP | UDP 161/162 | Network monitoring and management |

And some important protocols that do not work through the same TCP/UDP port model:

- **IP:** Provides addressing and packet delivery.
- **TCP:** Reliable, connection-oriented transport.
- **UDP:** Connectionless transport with lower overhead.
- **ICMP:** Used for network diagnostics and error reporting.
- **ARP:** Maps IPv4 addresses to MAC addresses on a local network.
- **TLS:** Provides encryption and authentication for communication.

Knowing port numbers is useful, but understanding what happens when a connection fails is even more important.

For example, if a website is unreachable, I should be able to investigate:

- Is the device connected to the network?
- Does it have a valid IP address?
- Is the default gateway reachable?
- Is DNS resolving correctly?
- Is the destination port reachable?
- Is a firewall blocking the connection?

That is the kind of thinking infrastructure administration requires.

---

## 8. Connecting Networking to Cloud Administration

This is where my original preparation becomes relevant again.

Cloud platforms do not eliminate networking. They provide infrastructure on which networking concepts are implemented and managed.

For example, consider AWS and Microsoft Azure.

<img src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1400&q=85" alt="Server racks inside a data centre" width="100%" height="auto" style="display:block;max-width:1000px;width:100%;height:auto;object-fit:cover;border-radius:12px;margin:16px auto;" />

| Concept | AWS | Microsoft Azure |
|---|---|---|
| Virtual Network | VPC | VNet |
| Virtual Machine | EC2 | Azure Virtual Machines |
| Network Firewall Rules | Security Groups / Network ACLs | Network Security Groups |
| DNS Service | Route 53 | Azure DNS |
| Load Balancing | Elastic Load Balancing | Azure Load Balancer |
| Private Network Connectivity | VPN / Direct Connect | VPN Gateway / ExpressRoute |

These are comparable services, not necessarily exact equivalents.

A cloud administrator needs to understand how resources communicate with each other, how traffic enters and leaves a network, and how access is controlled.

For example, imagine deploying a website on an Azure Virtual Machine.

You may have to:

1. Create a Resource Group.
2. Create a Virtual Network.
3. Configure subnets.
4. Provision a Virtual Machine.
5. Configure Network Security Groups.
6. Allow the required inbound traffic.
7. Configure DNS.
8. Monitor the machine and troubleshoot connectivity.

A simplified cloud deployment architecture might look like this:

```mermaid
flowchart TD
    U["Internet Users"] --> DNS["DNS"]
    DNS --> LB["Load Balancer"]
    LB --> FW["Network Security Rules"]
    FW --> SUBNET["Application Subnet"]
    SUBNET --> VM1["Virtual Machine 1"]
    SUBNET --> VM2["Virtual Machine 2"]
    VM1 --> DB["Database Subnet"]
    VM2 --> DB
    DB --> STORAGE["Storage / Persistent Data"]

    style U fill:#dbeafe,stroke:#2563eb,color:#111827
    style LB fill:#fef3c7,stroke:#d97706,color:#111827
    style FW fill:#fee2e2,stroke:#dc2626,color:#111827
    style STORAGE fill:#dcfce7,stroke:#16a34a,color:#111827
```

A website may be successfully deployed and still be inaccessible because of a misconfigured network rule.

That is why deployment knowledge and networking fundamentals must go together.

---

## 9. My Networking Practice Lab

Instead of only reading definitions, I want to become comfortable investigating networks from the terminal.

Here are some commands worth practising.

**On Windows (PowerShell / CMD):**

```powershell
# View IP configuration
ipconfig /all

# Test connectivity
ping 8.8.8.8

# Resolve a domain name
nslookup google.com

# Trace the route to a destination
tracert google.com

# View ARP cache
arp -a

# View active network connections
netstat -ano
```

**On Linux:**

```bash
# View network interfaces
ip addr

# View routing table
ip route

# View neighbour table
ip neigh

# Test connectivity
ping 8.8.8.8

# Perform DNS lookup
dig google.com

# View listening ports and connections
ss -tulnp

# Trace network route
traceroute google.com
```

A few tools I want to spend more time with:

<img src="https://upload.wikimedia.org/wikipedia/commons/d/df/Wireshark_icon.svg" alt="Wireshark logo" width="100" height="100" style="display:block;width:100px;height:100px;object-fit:contain;margin:12px 0;" />

**Wireshark:** To capture and inspect packets and understand what is happening at different network layers.

<img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-1o8TNilAqG3Q2bjBWk3YGvlTxEXGKZpSP_ApL4NluA&s" alt="Cisco Packet Tracer icon" width="100" height="100" style="display:block;width:100px;height:100px;object-fit:contain;margin:12px 0;" />

**Cisco Packet Tracer:** To build network topologies and practise routing, switching and network configuration.

<img src="https://nmap.org/images/nmap-logo-256x256.png" alt="Nmap logo" width="100" height="100" style="display:block;width:100px;height:100px;object-fit:contain;margin:12px 0;" />

**Nmap:** To discover hosts and inspect exposed services in networks where I have explicit authorisation.

I also want to become more comfortable with Windows Server, Linux administration, user permissions, remote access and firewall configuration.

---

## 10. What I Actually Learned

I went into this interview believing that my understanding of cloud deployment would be enough to demonstrate my readiness for a cloud administration role.

It wasn't.

I could discuss virtual machines, cloud services, application deployment and Pay-as-you-go models. But when the discussion moved towards the network beneath those services, I realised that my fundamentals needed more work.

And that is not a bad thing to discover during an interview.

In fact, it was useful.

I now understand that a cloud administrator cannot simply know where to click in Azure or AWS. They need to understand the systems behind those interfaces.

They should be able to answer questions like:

- Why is this machine not getting an IP address?
- Why can I ping an IP but not resolve a domain?
- Why is a particular port inaccessible?
- Why can a machine communicate within a subnet but not outside it?
- What does a firewall actually inspect?
- How does a router decide where to send a packet?
- What happens between entering a URL and receiving a webpage?

These are not isolated networking interview questions. They are everyday infrastructure problems.

I still want to build and deploy things in the cloud. But I also want to understand what happens underneath those deployments.

**Because deploying something successfully is one skill. Understanding why it works, why it fails and how to fix it is another.**

And I have some work to do on the second one.

---

## Further Reading

A few resources I would recommend for anyone studying networking and cloud infrastructure:

1. [RFC 1918 – Address Allocation for Private Internets](https://www.rfc-editor.org/rfc/rfc1918)
2. [RFC 9293 – Transmission Control Protocol](https://www.rfc-editor.org/rfc/rfc9293)
3. [RFC 1035 – Domain Names](https://www.rfc-editor.org/rfc/rfc1035)
4. [RFC 8446 – TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
5. [Microsoft Learn – Azure Networking](https://learn.microsoft.com/en-us/azure/networking/)
6. [AWS Networking and Content Delivery](https://docs.aws.amazon.com/networking/)
7. [Wireshark Documentation](https://www.wireshark.org/docs/)

That's all from TheWittySwan this week.

Sometimes an interview teaches you more about what you don't know than what you already know.

This one reminded me to look beneath the cloud.

Signing out, happy networking!! 🦢
