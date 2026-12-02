// 需要登入才能看的頁面：沒登入就導到登入頁，登入完再回來
//   <Route path="profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../../store/authSlice';

export default function RequireAuth({ children }) {
  const user = useSelector(selectUser);
  const location = useLocation();
  if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  return children;
}
