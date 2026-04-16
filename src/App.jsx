import React, { useEffect, useState } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs } from 'firebase/firestore';

/* ================= Firebase ================= */
const firebaseConfig = {
  apiKey: 'AIzaSyDOxAtJnyuvH5FqICEn2hKxLYgBcNn2_ko',
  authDomain: 'alwaad-auto-car.firebaseapp.com',
  projectId: 'alwaad-auto-car',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* ================= Helpers ================= */
function sendWhatsApp(phone, message) {
  if (!phone) return alert('لا يوجد رقم');
  const url = `https://wa.me/${phone.replace(
    /\D/g,
    ''
  )}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
}

/* ================= App ================= */
export default function App() {
  const [cars, setCars] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [contracts, setContracts] = useState([]);

  const [car, setCar] = useState({ name: '', plate: '' });
  const [tenant, setTenant] = useState({ name: '', phone: '' });
  const [contract, setContract] = useState({ tenant: '', car: '', price: '' });

  /* ================= Load ================= */
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const carsSnap = await getDocs(collection(db, 'cars'));
    setCars(carsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

    const tenantsSnap = await getDocs(collection(db, 'tenants'));
    setTenants(tenantsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

    const contractsSnap = await getDocs(collection(db, 'contracts'));
    setContracts(contractsSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }

  /* ================= Save ================= */
  async function addCar() {
    await addDoc(collection(db, 'cars'), car);
    setCar({ name: '', plate: '' });
    loadData();
  }

  async function addTenant() {
    await addDoc(collection(db, 'tenants'), tenant);
    setTenant({ name: '', phone: '' });
    loadData();
  }

  async function addContract() {
    await addDoc(collection(db, 'contracts'), contract);
    setContract({ tenant: '', car: '', price: '' });
    loadData();
  }

  /* ================= UI ================= */
  return (
    <div style={{ padding: 20, direction: 'rtl', fontFamily: 'Tahoma' }}>
      <img src="/logo.png" width="200" />

      <h1>🚗 نظام الوعد أوتو كار</h1>

      {/* ================= Cars ================= */}
      <h2>السيارات</h2>
      <input
        placeholder="اسم السيارة"
        value={car.name}
        onChange={(e) => setCar({ ...car, name: e.target.value })}
      />
      <input
        placeholder="اللوحة"
        value={car.plate}
        onChange={(e) => setCar({ ...car, plate: e.target.value })}
      />
      <button onClick={addCar}>إضافة</button>

      {cars.map((c) => (
        <div key={c.id}>
          {c.name} - {c.plate}
        </div>
      ))}

      {/* ================= Tenants ================= */}
      <h2>المستأجرين</h2>
      <input
        placeholder="الاسم"
        value={tenant.name}
        onChange={(e) => setTenant({ ...tenant, name: e.target.value })}
      />
      <input
        placeholder="الهاتف"
        value={tenant.phone}
        onChange={(e) => setTenant({ ...tenant, phone: e.target.value })}
      />
      <button onClick={addTenant}>إضافة</button>

      {tenants.map((t) => (
        <div key={t.id}>
          {t.name} - {t.phone}
          <button
            onClick={() =>
              sendWhatsApp(t.phone, `أهلاً ${t.name} من شركة الوعد 🚗`)
            }
          >
            واتساب
          </button>
        </div>
      ))}

      {/* ================= Contracts ================= */}
      <h2>العقود</h2>

      <select
        onChange={(e) => setContract({ ...contract, tenant: e.target.value })}
      >
        <option>اختر مستأجر</option>
        {tenants.map((t) => (
          <option key={t.id}>{t.name}</option>
        ))}
      </select>

      <select
        onChange={(e) => setContract({ ...contract, car: e.target.value })}
      >
        <option>اختر سيارة</option>
        {cars.map((c) => (
          <option key={c.id}>{c.name}</option>
        ))}
      </select>

      <input
        placeholder="السعر"
        onChange={(e) => setContract({ ...contract, price: e.target.value })}
      />

      <button onClick={addContract}>إضافة عقد</button>

      {contracts.map((c) => (
        <div key={c.id}>
          {c.tenant} - {c.car} - {c.price}
        </div>
      ))}
    </div>
  );
}

