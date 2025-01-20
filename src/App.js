import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar.js';
import Login from './components/Login.js';
import SignUp from './components/SignUp.js';
import PasswordChange from './components/PasswordChange.js';
import SignUpConfirmation from './components/SignUpConfirmation.js';
import VerificationSuccess from './components/VerificationSuccess.js';
import Footer from './components/Footer.js';
import Header from './components/Header.js';
import MyBooks from './components/MyBooks.js';
import Home from './components/Home.js';
import Banner from './components/Banner.js';
import FAQSection from './components/FAQSection.js';
import BrowseBooks from './components/BrowseBooks.js';
import Cart from './components/Cart.js';
import Contact from './components/Contact.js';
import BookDetails from './components/BookDetails.js';
import Checkout from './components/Checkout.js';
import FAQ from './components/FAQ.js';
import OrderConfirmed from './components/OrderConfirmed.js';
import ForgotPassword from './components/ForgotPassword.js';
import ResetPassword from './components/ResetPassword.js';
import BookPickup from './components/BookPickup.js';
import Dashboard from './components/Dashboard.js';
import PickupConfirmed from './components/PickupConfirmed.js';
import AdminDashboard from './components/AdminDashboard.js';
import VerificationFailed from './components/VerificationFailed.js';
import ScheduleReturn from './components/ScheduleReturn.js';
import DeleteAccount from './components/DeleteAccount.js';
import AccountDeleted from './components/AccountDeleted.js';
import './config/i18n.js';
import './App.css';

function App() {
  return (
    <Router>
      <AppInner />
    </Router>
  );
}

const AppInner = () => {
  return (
    <>
      <NavBar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/mybooks" element={<MyBooksPage />} />
          <Route path="/change-password" element={<PasswordChange />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/browse-books" element={<BrowseBooks />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/signup-confirmation" element={<SignUpConfirmation />} />
          <Route path="/book/:bookId" element={<BookDetails />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/order-confirmed" element={<OrderConfirmed />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/book-pickup" element={<BookPickup />} />
          <Route path="/schedule-return" element={<ScheduleReturn />} />
          <Route path="/dashboard/:userId/*" element={<Dashboard />} />
          <Route path="/admin-dashboard/:userId/*" element={<AdminDashboard />} />
          <Route path="/api/users/verify/:token" element={<VerificationSuccess />} />
          <Route path="/api/users/verify-email-change/:token" element={<VerificationSuccess />} />
          <Route path="/pickup-confirmed" element={<PickupConfirmed />} />
          <Route path="/verification-success" element={<VerificationSuccess />} />
          <Route path="/verification-failed" element={<VerificationFailed />} />
          <Route path="/delete-account" element={<DeleteAccount />} />
      <Route path="/account-deleted" element={<AccountDeleted />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
};

const HomePage = () => (
  <>
    <Banner />
    <Home />
    <FAQSection />
  </>
);

const MyBooksPage = () => (
  <>
    <Header />
    <MyBooks />
  </>
);

const CheckoutPage = () => (
  <>
    <Checkout />
    <FAQ />
  </>
);

export default App;
