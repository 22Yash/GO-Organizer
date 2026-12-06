import banner from "../assets/x.png";

export default function Navbar({ title }) {
  return (
    <nav>
      <span>{title}</span>
      <img src={banner} alt="Banner" />
    </nav>
  );
}
