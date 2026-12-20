import { useState } from 'react';
import {
  Checkbox,
  Icon,
  MultiSelect,
  PasswordField,
  QuantityStepper,
  Radio,
  RangeSlider,
  Select,
  Switch,
  TextArea,
  TextField,
  UploadBox,
} from '@/shared/core-components';
import { Block } from './Block';

const categories = ['Apparel', 'Footwear', 'Bags', 'Accessories', 'Home'].map((name) => ({
  value: name,
  label: name,
}));

const colours = [
  { value: 'white', label: 'White', dot: '#ffffff' },
  { value: 'blue', label: 'Blue', dot: '#9db0d3' },
  { value: 'black', label: 'Black', dot: '#23252f' },
  { value: 'sand', label: 'Sand', dot: '#d6c0a0' },
  { value: 'olive', label: 'Olive', dot: '#7d845a' },
];

const statuses = [
  { value: 'active', label: 'Active', dot: '#2c8f6b' },
  { value: 'draft', label: 'Draft', dot: '#7d8499' },
  { value: 'hidden', label: 'Hidden', dot: '#c24545' },
];

const rupees = (value: number) => `₹${value.toLocaleString('en-IN')}`;

export function FormsSection() {
  const [category, setCategory] = useState('Apparel');
  const [picked, setPicked] = useState(['blue', 'sand']);
  const [status, setStatus] = useState('active');
  const [note, setNote] = useState('');
  const [password, setPassword] = useState('');
  const [checks, setChecks] = useState(['In stock only']);
  const [delivery, setDelivery] = useState('Standard delivery');
  const [switches, setSwitches] = useState(['Show in store', 'Price each variant']);
  const [quantity, setQuantity] = useState(12);
  const [price, setPrice] = useState(3500);
  const [files, setFiles] = useState<File[]>([]);
  const [logo, setLogo] = useState<File[]>([]);

  const toggle = (list: string[], name: string) =>
    list.includes(name) ? list.filter((item) => item !== name) : [...list, name];

  return (
    <>
      <Block title="Text fields">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] items-start gap-5">
          <TextField
            label="Product name"
            placeholder="Linen shirt"
            hint="Shown on the storefront"
          />
          <TextField label="Price" prefix="₹" placeholder="1,499" hint="Includes GST" />
          <TextField
            label="Search"
            type="search"
            prefix={<Icon name="search" size={18} />}
            placeholder="Search products"
            hint="Name, SKU or category"
          />
          <TextField
            label="SKU"
            placeholder="LS-101"
            error="This SKU is already used. Try another one."
          />
          <TextField
            label="Disabled"
            placeholder="Set by the category"
            disabled
            hint="Change it in Categories"
          />
          <PasswordField
            label="Temporary password"
            autoComplete="new-password"
            canGenerate
            value={password}
            onChange={setPassword}
          />
        </div>
      </Block>

      <Block title="Dropdowns">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] items-start gap-5">
          <Select
            label="Single choice"
            options={categories}
            value={category}
            onChange={setCategory}
          />
          <MultiSelect
            label="Many choices, with search"
            placeholder="Choose colours"
            options={colours}
            values={picked}
            onChange={setPicked}
          />
          <Select
            label="With status colour"
            options={statuses}
            value={status}
            onChange={setStatus}
          />
          <Select
            inline
            label="Show"
            options={categories}
            value={category}
            onChange={setCategory}
          />
          <TextArea
            label="Long text"
            placeholder="Describe the fabric, fit and care"
            maxLength={200}
            value={note}
            onChange={setNote}
          />
        </div>
      </Block>

      <Block title="Checkboxes" className="flex-[1_1_250px]">
        <div>
          {['In stock only', 'Has a discount', 'Cash on delivery'].map((name) => (
            <Checkbox
              key={name}
              checked={checks.includes(name)}
              onChange={() => {
                setChecks(toggle(checks, name));
              }}
            >
              {name}
            </Checkbox>
          ))}
        </div>
      </Block>

      <Block title="Radio buttons" className="flex-[1_1_250px]">
        <div role="radiogroup" aria-label="Delivery">
          {['Standard delivery', 'Express delivery', 'Store pickup'].map((name) => (
            <Radio
              key={name}
              name="delivery"
              checked={delivery === name}
              onChange={() => {
                setDelivery(name);
              }}
            >
              {name}
            </Radio>
          ))}
        </div>
      </Block>

      <Block title="Switches" className="flex-[1_1_280px]">
        <div>
          {['Show in store', 'Price each variant', 'Low stock alerts'].map((name) => (
            <div key={name} className="flex min-h-11 items-center justify-between gap-3">
              <span>{name}</span>
              <Switch
                label={name}
                checked={switches.includes(name)}
                onToggle={() => {
                  setSwitches(toggle(switches, name));
                }}
              />
            </div>
          ))}
        </div>
      </Block>

      <Block title="Quantity" className="flex-[1_1_250px]">
        <QuantityStepper label="quantity" value={quantity} onChange={setQuantity} />
      </Block>

      <Block title="Price filter" className="flex-[1_1_250px]">
        <RangeSlider
          label="Highest price"
          min={500}
          max={6000}
          step={100}
          value={price}
          format={rupees}
          onChange={setPrice}
        />
      </Block>

      <Block title="Image upload" className="flex-[1_1_280px]">
        <UploadBox
          title="Add product photos"
          hint="JPG or PNG, up to 5 MB each"
          accept="image/jpeg,image/png"
          onFiles={setFiles}
        />
        {files.length > 0 && (
          <ul className="text-[13px] text-muted-foreground">
            {files.map((file) => (
              <li key={file.name}>{file.name}</li>
            ))}
          </ul>
        )}
        <UploadBox
          title="Add a logo"
          hint="One PNG, JPEG or WebP, up to 2 MB"
          accept="image/png,image/jpeg,image/webp"
          multiple={false}
          onFiles={setLogo}
        />
        {logo[0] && <p className="text-[13px] text-muted-foreground">{logo[0].name}</p>}
      </Block>
    </>
  );
}
