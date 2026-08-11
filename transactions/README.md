# Transaction Forms

This folder contains the standalone transaction forms and Flask API:

- `transaction_server.py`
- `ipd_admission.html`
- `ipd_admission.js`
- `ipd_order.html`
- `ipd_order.js`
- `api.js`
- `style.css`
- `requirements-transaction.txt`
- `.env.transaction.example`
- `sql/001_lab_order_schema.sql`

To run it from this folder:

```sh
python3 -m pip install -r requirements-transaction.txt
python3 transaction_server.py
```

Open `http://localhost:8000/` for IPD Admission and `http://localhost:8000/ipd-order` for IPD Lab Order.

If you move this folder to a different root directory, keep these files together.
