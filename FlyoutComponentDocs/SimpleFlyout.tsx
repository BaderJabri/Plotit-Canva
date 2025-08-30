<div
  style={{
    height: '400px'
  }}
>
  <Flyout
    description="Filter your search"
    footer={<Box padding="2u"><Columns spacing="1u"><Column><Button onClick={() => {}} stretch variant="secondary">Clear all</Button></Column><Column><Button onClick={() => {}} stretch variant="primary">Apply</Button></Column></Columns></Box>}
    headerEnd={<Button icon={() => {}} onClick={() => {}} variant="tertiary"/>}
    onRequestClose={() => {}}
    placement="bottom-start"
    title="All filters"
    trigger={<Button onClick={() => {}} variant="secondary">Open Menu</Button>}
    width="32u"
  >
    <Box padding="2u">
      <Rows spacing="2u">
        <Select
          options={[
            {
              value: 'Apple'
            },
            {
              value: 'Apricot'
            },
            {
              value: 'Banana'
            },
            {
              value: 'Guava'
            },
            {
              value: 'Mango'
            },
            {
              value: 'Nectarine'
            },
            {
              value: 'Pear'
            }
          ]}
          placeholder="Fruit"
          stretch
        />
        <Rows spacing="0.5u">
          <Text size="xsmall">
            Filters
          </Text>
          <Checkbox label="Audio" />
          <Checkbox label="Image" />
          <Checkbox label="Video" />
        </Rows>
      </Rows>
    </Box>
  </Flyout>
</div>