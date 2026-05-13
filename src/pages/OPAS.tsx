import { useState } from 'react';
import Layout from '../components/Layout';
import { Calendar, Activity } from 'lucide-react';
import PlanificationOPAS from './PlanificationOPAS';
import PiloteOPAS from './PiloteOPAS';
import './OPAS.css';

const OPAS = () => {
  return (
    <Layout title="" showBack>
      <div className="cf-opas-view cf-hub-root">
        <div className="opas-content-area">
          <PlanificationOPAS noLayout />
        </div>
      </div>
    </Layout>
  );
};

export default OPAS;
