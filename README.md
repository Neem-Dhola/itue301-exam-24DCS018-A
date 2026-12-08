# SwiftParcel: Courier Booking & Tracking (ITUE301, Set A)

Repository: `itue301-exam-24DCS018-A` - AWDF external practical examination.

## MongoDB setup
Start MongoDB locally (or create an Atlas cluster and use its URI). Collections: Customer, Hub, Parcel.

## Run the backend
    cd backend
    npm install
    cp .env.example .env     # set MONGO_URI, JWT_SECRET, PORT
    npm run seed             # 3 hubs, one not operational
    npm start

## Run the frontend
    cd frontend
    npm install
    cp .env.example .env     # VITE_API_URL
    npm run dev

## Agent account
Register normally, then in mongosh and log in again:

    use swiftparcel
    db.Customer.updateOne({ email: "agent@example.com" }, { $set: { role: "agent" } })

## Richardson Maturity Model: Level 2
Resources have their own URIs and use GET/POST/PATCH with meaningful status codes.
It is not Level 3 because responses carry no hypermedia (HATEOAS) links.

## Bundle size (Task 2)
| Build | Main JS size | gzip |
|---|---|---|
| Before lazy loading | | |
| After lazy loading | | |

For "before": in App.jsx replace the `lazy(...)` line with `import AgentPanel from './pages/AgentPanel.jsx';`,
run `npm run build`, record the size, then restore the line and build again.
For the Network screenshot: `npm run preview`, log in as agent on another page, enable Slow 3G, clear the log, click "Agent panel".
(Logging in as agent opens /agent directly, so go to My parcels and refresh first.)
Preview runs on port 4173.

## Cache timings for GET /api/v1/hubs (Task 5)
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | | |
| 2 | | |
| 3 | | |
| Average | | |

Interpretation: (write after measuring)

For each MISS, wait 60 s or toggle a hub with PATCH.

## Scaling analysis
With 3 instances, each has its own node-cache, so a PATCH clears only one copy and the others serve stale hubs for up to 60 s.
The in-process EventEmitter keeps jobs in one instance's memory: a crash or restart loses pending notifications, with no retry or load sharing.
Replace node-cache with a shared Redis cache, and the EventEmitter with a durable message queue (BullMQ or RabbitMQ) and workers.
This keeps instances stateless: any instance can serve any request (JWT already avoids server-side sessions).

## API test order (Postman)
1. POST /api/v1/auth/register `{"name":"Asha","email":"asha@example.com","password":"secret123","phone":"9999999999"}`
2. POST /api/v1/auth/login (copy the token; use it as a Bearer token)
3. GET /api/v1/hubs
4. POST /api/v1/parcels `{"originHubId":"<id>","destinationCity":"Surat","weightKg":2,"serviceType":"express"}` gives 201, charge 135
5. Register the same email again gives 409
6. GET /api/v1/parcels/my, PATCH /api/v1/parcels/:id/cancel
7. As agent: PATCH /api/v1/parcels/:id/status `{"status":"in-transit"}` (use a booked parcel), PATCH /api/v1/hubs/:id

## Submission checklist
- Public repo `itue301-exam-[roll-number]-[batch]`; `.env` not committed
- Repo link + final commit SHA (`git rev-parse HEAD`)
- `[RollNo]_SetA_Report.pdf` with: MyParcels (badges and filter), POST 201, a 400/409, build chunk, Slow 3G Network tab,
  X-Cache MISS then HIT, console log with POST line before [NOTIFY] done, Parcel document in Compass/Atlas
