import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import Ticker from '../ui/Ticker';

const Layout = ({ children }) => {
    const [isTickerVisible, setIsTickerVisible] = React.useState(false);

    return (
        <div className="flex flex-col min-h-screen bg-bg">
            <Navbar />
            <main className="flex-1 w-full">
                {children}
            </main>
            <Ticker onVisibilityChange={setIsTickerVisible} />
            <Footer hasTicker={isTickerVisible} />
        </div>
    );
};

export default Layout;
