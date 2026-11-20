export default function LencanaStatusBayar({ status }) {
  const lunas = status === 'lunas'
  return (
    <span className={`lencana whitespace-nowrap ${lunas ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}`}>
      {lunas ? 'Lunas' : 'Belum lunas'}
    </span>
  )
}
