# books app

## running the application

run both frontend and backend with the dev script:

```bash
./dev.sh
```

this starts:
- frontend at http://localhost:3000
- backend at http://localhost:5000

## running services separately

backend:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
flask run --port=5000
```

frontend:
```bash
cd frontend
npm install
npm run dev
```

## assumptions

1. python 3 and node.js are installed on the system
2. ports 3000 and 5000 are available
