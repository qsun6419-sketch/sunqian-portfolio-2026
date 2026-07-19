import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// 注意：这里刻意不使用 React.StrictMode。
// react-pageflip（StPageFlip）在 StrictMode 的开发环境双挂载下会重复初始化，
// 导致翻页实例错乱，因此直接挂载。
ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
