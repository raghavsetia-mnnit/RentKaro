import { createBrowserRouter } from 'react-router';
import { Root } from './pages/Root';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ItemDetail } from './pages/ItemDetail';
import { AddItem } from './pages/AddItem';
import { Dashboard } from './pages/Dashboard';
import { Chat } from './pages/Chat';
import { Profile } from './pages/Profile';
import { NotFound } from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: 'login', Component: Login },
      { path: 'signup', Component: Signup },
      { path: 'item/:id', Component: ItemDetail },
      { path: 'add-item', Component: AddItem },
      { path: 'dashboard', Component: Dashboard },
      { path: 'chat', Component: Chat },
      { path: 'chat/:conversationId', Component: Chat },
      { path: 'profile/:userId', Component: Profile },
      { path: '*', Component: NotFound },
    ],
  },
]);
