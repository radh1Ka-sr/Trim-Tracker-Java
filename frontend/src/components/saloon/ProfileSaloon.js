import React, { useState, useEffect } from 'react';
import ProfileTable from './ProfileTable';
import AddSaloonServiceForm from './AddSaloonServiceForm';
import { ChakraProvider, useToast } from '@chakra-ui/react';

const ProfileSaloonInner = () => {
  const toast = useToast();
  const [saloonData, setSaloonData] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('saloon')) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const sync = () => {
      try {
        const next = JSON.parse(localStorage.getItem('saloon'));
        if (next) setSaloonData(next);
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  if (!saloonData || !saloonData.email) {
    return (
      <div className="p-4 text-center text-muted">
        Salon data not found. Please log in again.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-evenly' }}>
      <div style={{ margin: '3rem', width: '32rem', minHeight: '20rem' }}>
        <div className="card">
          <img
            src={saloonData.imageAddress || ''}
            className="card-img-top"
            alt={saloonData.saloonName || 'Salon'}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div className="card-body">
            <h5 className="card-title" style={{ display: 'flex', justifyContent: 'center' }}>
              {saloonData.saloonName}
            </h5>
            <ul className="list-group list-group-flush">
              <li className="list-group-item">Email : {saloonData.email}</li>
              <li className="list-group-item">Owner : {saloonData.name}</li>
              <li className="list-group-item">Address : {saloonData.address}</li>
            </ul>
          </div>
        </div>
      </div>
      <div style={{ margin: '3rem', width: '30rem', minWidth: '280px' }}>
        <AddSaloonServiceForm
          toast={toast}
          onSaloonUpdated={(s) => setSaloonData(s)}
        />
        <ProfileTable
          services={saloonData.services || []}
          prices={saloonData.prices || []}
          times={saloonData.averageTimes || []}
        />
      </div>
    </div>
  );
};

const ProfileSaloon = () => (
  <ChakraProvider>
    <ProfileSaloonInner />
  </ChakraProvider>
);

export default ProfileSaloon;
