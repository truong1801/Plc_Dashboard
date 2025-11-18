import { Layout } from 'antd';
import WeightTable from './WeightCard';

const { Content } = Layout;

const App = () => {
  return (
    <Layout style={{ minHeight: '100vh', width: '100vw' }}>


      <Content style={{ margin: '0', padding: '0' }}>
        
        <div style={{ padding: '24px', height: '100%' }}>
           <WeightTable />
        </div>

      </Content>
    </Layout>
  );
};

export default App;