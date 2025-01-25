import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';

const StateFilter = ({ value, onChange, options }) => {
  return (
    <FormControl variant="outlined" size="small" fullWidth>
      <InputLabel>Estado</InputLabel>
      <Select
        value={value}
        onChange={onChange}
        label="Estado"
      >
        {options.map((option) => (
          <MenuItem key={option.key} value={option.value}>
            {option.value}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default StateFilter;
