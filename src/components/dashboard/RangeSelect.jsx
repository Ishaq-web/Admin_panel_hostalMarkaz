import CustomSelect from '../common/CustomSelect'

export default function RangeSelect({ value, onChange, options = ['Weekly', 'Monthly', 'Yearly'] }) {
  return (
    <CustomSelect value={value} onChange={onChange} options={options} size="sm" />
  )
}