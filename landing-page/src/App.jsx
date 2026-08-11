import React from 'react';
import './index.css'; // or App.css if we rename it, let's just stick to index.css and remove App.css

function App() {
  const masterEntryLinks = [
    {
      href: 'patient.html', // Note: this was patient.html in the original
      title: 'Patient',
      subtitle: 'Patient demographic details',
    },
    {
      href: 'doctor_master.html',
      title: 'Doctor',
      subtitle: 'Doctor profiles & specialization',
    },
    {
      href: 'medicine.html',
      title: 'Medicine',
      subtitle: 'Medicine inventory master',
    },
    {
      href: 'staff_master.html',
      title: 'Staff',
      subtitle: 'Hospital personnel profiles',
    },
    {
      href: 'forms/role.html',
      title: 'Role',
      subtitle: 'System roles and access',
    },
    {
      href: 'forms/department.html',
      title: 'Department',
      subtitle: 'Hospital departments',
    },
    {
      href: 'forms/insurance.html',
      title: 'Insurance',
      subtitle: 'Insurance provider details',
    },
    {
      href: 'bed.html',
      title: 'Bed',
      subtitle: 'Bed allocation & tracking',
    },
    {
      href: 'ward.html',
      title: 'Ward',
      subtitle: 'Ward and room management',
    },
    {
      href: 'lab_test.html',
      title: 'Lab Test',
      subtitle: 'Laboratory test configurations',
    }
  ];

  const transactionEntryLinks = [
    {
      href: 'http://localhost:8000/admission',
      title: 'Admission',
      subtitle: 'Inpatient admission details',
    },
    {
      href: 'http://localhost:8000/ipd-order',
      title: 'Lab Order',
      subtitle: 'IPD laboratory orders',
    }
  ];

  const handleExit = () => {
    window.close();
  };

  return (
    <>
      <header className="top-header">
        <div className="header-content">
          <h1 className="main-title">HOSPITAL MANAGEMENT SYSTEM</h1>
          <p className="sub-title">Master & Transaction Data Management System</p>
        </div>
        <button className="exit-btn" onClick={handleExit}>Exit</button>
      </header>
      <div className="accent-line"></div>

      <main className="main-container">
        {/* Master Entry Column */}
        <div className="column">
          <div className="column-header master-entry">
            MASTER ENTRY
          </div>
          <div className="card-list">
            {masterEntryLinks.map((link, index) => (
              <a key={index} href={link.href} className="card">
                <div className="card-title">{link.title}</div>
                <div className="card-subtitle">{link.subtitle}</div>
              </a>
            ))}
          </div>
        </div>

        {/* Transaction Entry Column */}
        <div className="column">
          <div className="column-header transaction-entry">
            TRANSACTION ENTRY
          </div>
          <div className="card-list">
            {transactionEntryLinks.map((link, index) => (
              <a key={index} href={link.href} className="card">
                <div className="card-title">{link.title}</div>
                <div className="card-subtitle">{link.subtitle}</div>
              </a>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

export default App;
