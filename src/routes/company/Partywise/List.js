import React, { useEffect, useState, useRef } from "react";
import { connect } from "react-redux";
import { Button, Card, Divider, Select, Table, Modal, message } from "antd";
import SearchBox from "../../../components/SearchBox";
import moment from "moment";
import IntlMessages from "../../../util/IntlMessages";
import {
  fetchInwardList,
  getCoilsByPartyId,
  getS3PDFUrl,
  setInwardSelectedForDelivery,
  getLocationList,
} from "../../../appRedux/actions";
import { sidebarMenuItems } from "../../../constants";
import useDebounce from "../../../components/useDebounce";

const Option = Select.Option;

const partyWiseMenuConstants = {
  plan: "Plan",
  retrieve: "Retrieve",
  view: "View",
  export: "Export",
  cancelFinish: "Cancel Finish",
  editFinish: "Edit Finish",
  addInward: "Add Inward",
  deliver: "Deliver",
};
const List = (props) => {
  const [sortedInfo, setSortedInfo] = useState({
    order: "asc",
    columnKey: "createdOn",
  });
  const [filteredInfo, setFilteredInfo] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [locationValue, setLocationValue] = useState("");
  const [customerValue, setCustomerValue] = useState("");
  const [customerLabel, setCustomerLabel] = useState("");
  const { inwardList, totalItems, totalPresentWeight, totalInStockWeight } =
    props.inward;
  const debouncedSearchValue = useDebounce(searchValue, 500);
  const lastSearchRef = useRef("");
  const [menuPartyWiseLabelList, setMenuPartyWiseLabelList] = useState([]);
  const [partywisepermission, setPartywisePermission] = useState([]);

  const [selectedCBKeys, setSelectedCBKeys] = React.useState([]);
  const [selectedRowData, setSelectedRowData] = React.useState([]);

  const [pageNo, setPageNo] = React.useState(1);
  const [totalPageItems, setTotalItems] = React.useState(0);
  const [showRetrieve, setShowRetrieve] = React.useState(false);
  const [selectedCoil, setSelectedCoil] = React.useState([]);
  const [selectedLocation, setSelectedLocation] = React.useState([]);
  const [pageSize, setPageSize] = useState(15);

  const columns = [
    {
      title: "Coil Number",
      dataIndex: "coilNumber",
      key: "coilNumber",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "coilNumber" && sortedInfo.order,
    },
    {
      title: "Inward Type",
      dataIndex: "inwardType",
      key: "inwardType",
      filters: [],
      sorter: false,
    },
    {
      title: "Customer Batch No",
      dataIndex: "customerBatchId",
      key: "customerBatchId",
      filteredValue: filteredInfo ? filteredInfo["customerBatchId"] : null,
      onFilter: (value, record) => record.customerBatchId == value,
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "customerBatchId" && sortedInfo.order,
    },
    {
      title: "Material",
      dataIndex: "materialDesc",
      key: "materialDesc",
      filteredValue: filteredInfo ? filteredInfo["materialDesc"] : null,
      onFilter: (value, record) => record.materialDesc == value,
      filters:
        inwardList.length > 0
          ? [...new Set(inwardList.map((item) => item.materialDesc))].map(
              (material) => ({ text: material, value: material }),
            )
          : [],
      sorter: false,
    },
    {
      title: "Thickness",
      dataIndex: "fThickness",
      key: "fThickness",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "fThickness" && sortedInfo.order,
      render: (text, record) => {
        return record.fThickness;
      },
      // render: (text, record) => {
      //   if (record.fThickness) return record.fThickness;
      //   else {
      //     let thickness = "";
      //     expandedRow.forEach((row) => {
      //       if (row.child.includes(record.instructionId)) {
      //         thickness = row.fThickness;
      //       }
      //     });
      //     return thickness;
      //   }
      // },
    },
    {
      title: "Width",
      dataIndex: "fWidth",
      key: "fWidth",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "fWidth" && sortedInfo.order,
      render: (text, record) => {
        return record.fWidth || record.actualWidth || record.plannedWidth;
      },
    },
    {
      title: "Length",
      dataIndex: "fLength",
      key: "fLength",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "fLength" && sortedInfo.order,
      render: (text, record) => {
        return record.fLength || record.actualLength || record.plannedLength;
      },
    },
    {
      title: "Present Weight",
      dataIndex: "inStockWeight",
      key: "inStockWeight",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "inStockWeight" && sortedInfo.order,
      render: (text, record) => {
        return (
          record.inStockWeight || record.actualWeight || record.plannedWeight
        );
      },
    },
    {
      title: "No of pcs",
      dataIndex: "noofpieces",
      key: "noofpieces",
      filters: [],
      sorter: false,
      render: (text, record) => {
        if (record.inwardStatus && record.inwardStatus === "DISPATCHED") {
          return 0;
        }
        return (
          record.noofpieces ||
          record.actualNoOfPieces ||
          record.plannedNoOfPieces
        );
      },
    },
    {
      title: "Created Date",
      dataIndex: "createdOn",
      key: "createdOn",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "createdOn" && sortedInfo.order,
      render: (value) => {
        return moment(value).format("Do MMM YYYY");
      },
    },
    {
      title: "Status",
      dataIndex: "inwardStatus",
      key: "status",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "status" && sortedInfo.order,
      render: (text, record) => {
        return record.inwardStatus || record.statusName;
      },
    },
    {
      title: "Classification",
      dataIndex: "classificationName",
      key: "classificationName",
    },
    partywisepermission === "ENDUSER_TAG_WISE_PACKETS"
      ? {}
      : {
          title: "End User Tags",
          dataIndex: "endUserTagName",
          key: "endUserTagName",
        },
    partywisepermission === "ENDUSER_TAG_WISE_PACKETS"
      ? {}
      : {
          title: "Action",
          dataIndex: "",
          key: "x",
          render: (text, record) => (
            <span>
              {record.instructionId ? (
                <span className="gx-link"></span>
              ) : (
                <span>
                  {menuPartyWiseLabelList.length > 0 &&
                    menuPartyWiseLabelList.includes(
                      partyWiseMenuConstants.plan,
                    ) &&
                    record.inwardType !== "Sheet" && (
                      <>
                        <span
                          className="gx-link"
                          onClick={() =>
                            props.history.push(`plan/${record.coilNumber}`)
                          }
                        >
                          Plan
                        </span>
                        <Divider type="vertical" />
                      </>
                    )}
                  {menuPartyWiseLabelList.length > 0 &&
                    menuPartyWiseLabelList.includes(
                      partyWiseMenuConstants.retrieve,
                    ) && (
                      <>
                        <span
                          className="gx-link"
                          onClick={() => {
                            props.getS3PDFUrl(record.inwardEntryId);
                            setShowRetrieve(true);
                          }}
                        >
                          Retrieve
                        </span>
                        <Divider type="vertical" />
                      </>
                    )}
                  {menuPartyWiseLabelList.length > 0 &&
                    menuPartyWiseLabelList.includes(
                      partyWiseMenuConstants.cancelFinish,
                    ) && (
                      <>
                        <span
                          className="gx-link"
                          onClick={() =>
                            props.history.push(`unfinish/${record.coilNumber}`)
                          }
                        >
                          Cancel finish
                        </span>
                        <Divider type="vertical" />
                      </>
                    )}
                  {menuPartyWiseLabelList.length > 0 &&
                    menuPartyWiseLabelList.includes(
                      partyWiseMenuConstants.editFinish,
                    ) && (
                      <span
                        className="gx-link"
                        onClick={() =>
                          props.history.push(`editFinish/${record.coilNumber}`)
                        }
                      >
                        Edit finish
                      </span>
                    )}
                </span>
              )}
            </span>
          ),
        },
  ];

  useEffect(() => {
    if (debouncedSearchValue === lastSearchRef.current) return;
    lastSearchRef.current = debouncedSearchValue;

    setPageNo(1);
    props.fetchInwardList(
      1,
      pageSize,
      debouncedSearchValue,
      customerValue,
      sortedInfo.order === "descend" ? "DESC" : "ASC",
      sortedInfo.columnKey,
      partywisepermission === "ENDUSER_TAG_WISE_PACKETS" ? "ENDUSER" : "",
      locationValue,
    );
  }, [debouncedSearchValue]);

  useEffect(() => {
    props.fetchInwardList(
      pageNo,
      pageSize,
      searchValue,
      customerValue,
      sortedInfo.order === "descend" ? "DESC" : "ASC",
      sortedInfo.columnKey,
      partywisepermission === "ENDUSER_TAG_WISE_PACKETS" ? "ENDUSER" : "",
      locationValue,
    );
    const menus = localStorage.getItem("Menus")
      ? JSON.parse(localStorage.getItem("Menus"))
      : [];
    if (menus.length > 0) {
      const menuLabels = menus.filter(
        (menu) => menu.menuKey === sidebarMenuItems.partywiseRegister,
      );
      let menuPartyWiseLabels = [];
      if (menuLabels.length > 0) {
        menuPartyWiseLabels = menuLabels[0]?.permission
          ? menuLabels[0]?.permission?.split(",")
          : [];
        if (menuLabels.length === 1)
          setPartywisePermission(menuLabels[0].permission);
      }
      setMenuPartyWiseLabelList(menuPartyWiseLabels);
    }
  }, []);

  useEffect(() => {
    if (totalItems) {
      setTotalItems(totalItems);
    }
  }, [totalItems]);

  const handleChange = (pagination, filters, sorter, partyId) => {
    setSortedInfo(sorter);
    setFilteredInfo(filters);
    setPageNo(pagination.current || 1);

    props.fetchInwardList(
      pagination.current || 1,
      pagination.pageSize,
      searchValue,
      customerValue,
      sorter.order === "descend" ? "desc" : "asc",
      sorter.columnKey,
      partywisepermission === "ENDUSER_TAG_WISE_PACKETS" ? "ENDUSER" : "",
      locationValue,
    );
  };

  const clearFilters = (value) => {
    setCustomerValue("");
    setFilteredInfo(null);
    setSortedInfo({});
    setSearchValue("");
    setPageNo(1);
    setLocationValue("");
    lastSearchRef.current = "";
    props.fetchInwardList(1, 15);
  };

  const exportSelectedData = () => {};

  const handleCustomerChange = (value, label) => {
    if (value) {
      setCustomerValue(value);
      setCustomerLabel(label.props.children);
      setPageNo(1);
      props.fetchInwardList(
        1,
        pageSize,
        searchValue,
        value,
        sortedInfo.order === "descend" ? "desc" : "asc",
        sortedInfo.columnKey,
        partywisepermission === "ENDUSER_TAG_WISE_PACKETS" ? "ENDUSER" : "",
        locationValue,
      );
    } else {
      setCustomerValue("");
      setCustomerLabel("");
    }
  };

  const handleLocationChange = (value) => {
    if (value) {
      setLocationValue(value);
      setPageNo(1);
      props.fetchInwardList(
        1,
        pageSize,
        searchValue,
        customerValue,
        sortedInfo.order === "descend" ? "desc" : "asc",
        sortedInfo.columnKey,
        partywisepermission === "ENDUSER_TAG_WISE_PACKETS" ? "ENDUSER" : "",
        value,
      );
    } else {
      setLocationValue("");
    }
  };

  const handleBlur = () => {};

  function handleFocus() {}

  const storeKey = (data, selected) => {
    if (selectedCBKeys.includes(data.key) && !selected) {
      const newSet = selectedCBKeys;
      const index = selectedCBKeys.indexOf(data.key);
      newSet.splice(index, 1);
      setSelectedCBKeys(newSet);
      setSelectedRowData((oldData) =>
        oldData.filter((row) => row.key !== data.key),
      );
      return;
    } else if (selected && !selectedCBKeys.includes(data.key)) {
      setSelectedCBKeys((oldArr) => [...oldArr, data.key]);
      setSelectedRowData((oldData) => [...oldData, data]);
    }
  };

  const getKey = (data, selected) => {
    if (
      data.inwardStatus === "READY TO DELIVER" ||
      data.statusName === "READY TO DELIVER" ||
      data.inwardStatus === "RECEIVED" ||
      data.statusName === "RECEIVED"
    ) {
      storeKey(data, selected);
      if (data.children) {
        data.children.map((item) => getKey(item, selected));
      }
    }
  };

  const rowSelection = {
    onSelect: (record, selected, selectedRows) => {
      if (
        record.inwardStatus === "READY TO DELIVER" ||
        record.statusName === "READY TO DELIVER" ||
        record.inwardStatus === "RECEIVED" ||
        record.statusName === "RECEIVED"
      ) {
        if (record.key.includes("-") && !selected) {
          const eKeys = record.key.split("-");
          let removeKeys = [record.key];
          eKeys.forEach((key) => {
            selectedRows.forEach((row) => {
              if (`${row.coilNumber}` === key) {
                removeKeys.push(row.key);
              }
            });
          });
          removeKeys.forEach((key) => {
            storeKey({ key }, selected);
          });
        } else getKey(record, selected);
      }
      const selectedCoil = selectedRows.map((row) => row?.partyId) || [];
      setSelectedCoil(Array.from(new Set(selectedCoil)));

      const selectedLocation = selectedRows.map((row) => row?.locationId) || [];
      setSelectedLocation(Array.from(new Set(selectedLocation)));
    },
    getCheckboxProps: (record) => ({
      disabled:
        record.inwardStatus !== "READY TO DELIVER" &&
        record.statusName !== "READY TO DELIVER" &&
        record.inwardStatus !== "RECEIVED" &&
        record.statusName !== "RECEIVED",
    }),
    onSelectAll: (selected, selectedRows, changeRows) => {
      if (changeRows.length === selectedCBKeys.length) {
        setSelectedCBKeys([]);
        setSelectedRowData([]);
      } else {
        changeRows.map((item) => {
          if (
            item.inwardStatus === "READY TO DELIVER" ||
            item.statusName === "READY TO DELIVER" ||
            item.inwardStatus === "RECEIVED" ||
            item.statusName === "RECEIVED"
          ) {
            getKey(item);
          }
        });
      }
      const selectedCoil = selectedRows.map((row) => row?.partyId) || [];
      setSelectedCoil(Array.from(new Set(selectedCoil)));

      const selectedLocation = selectedRows.map((row) => row?.locationId) || [];
      setSelectedLocation(Array.from(new Set(selectedLocation)));
    },
    selectedRowKeys: selectedCBKeys,
  };

  useEffect(() => {
    if (!props.party.locationList || props.party.locationList?.length === 0) {
      props.getLocationList();
    }
  }, []);

  const gets3PDFurl = () => {
    return (
      <>
        <div>
          <a href={props?.inward.s3pdfurl?.inward_pdf} target="_blank">
            Inward PDF
          </a>{" "}
          &nbsp;&nbsp;&nbsp;
          <a href={props?.inward.s3pdfurl?.qrcode_inward_pdf} target="_blank">
            Inward QR Code
          </a>
        </div>
        {props.inward.s3pdfurl?.plan_pdfs?.length > 0 && (
          <div>
            <p>Plan PDF</p>
            {props.inward.s3pdfurl?.plan_pdfs?.map((item) => (
              <>
                <a href={item?.pdfS3Url} target="_blank">
                  {item.id}
                </a>
                <br />
              </>
            ))}
          </div>
        )}
        {props.inward.s3pdfurl?.dc_pdfs?.length > 0 && (
          <div>
            <p>DC PDF</p>
            {props.inward.s3pdfurl?.dc_pdfs?.map((item) => (
              <a href={item?.pdfS3Url} target="_blank">
                {item.id}
              </a>
            ))}
          </div>
        )}
      </>
    );
  };
  return (
    <div>
      <h1>
        <IntlMessages id="sidebar.company.partywiseRegister" />
      </h1>
      <Card>
        <div className="gx-flex-row gx-flex-1">
          <div
            className="table-operations gx-col"
            style={{ paddingLeft: "0px" }}
          >
            <Select
              id="select"
              showSearch
              style={{ width: 165 }}
              placeholder="Select a customer"
              optionFilterProp="children"
              onChange={handleCustomerChange}
              value={customerValue}
              onFocus={handleFocus}
              onBlur={handleBlur}
              filterOption={(input, option) =>
                option.props.children
                  .toLowerCase()
                  .indexOf(input.toLowerCase()) >= 0
              }
            >
              {props.party.partyList.length > 0 &&
                props.party.partyList.map((party) => (
                  <Option key={party.nPartyId} value={party.nPartyId}>
                    {party.partyName}
                  </Option>
                ))}
            </Select>
            &emsp;
            <Select
              id="select"
              showSearch
              style={{ width: 165 }}
              placeholder="Select a location"
              optionFilterProp="children"
              onChange={handleLocationChange}
              value={locationValue}
              onFocus={handleFocus}
              onBlur={handleBlur}
              filterOption={(input, option) =>
                option.props.children
                  .toLowerCase()
                  .indexOf(input.toLowerCase()) >= 0
              }
            >
              {props.party?.locationList?.length > 0 &&
                props?.party?.locationList?.map((location) => (
                  <Option key={location.locationId} value={location.locationId}>
                    {location.locationName}
                  </Option>
                ))}
            </Select>
            &emsp;
            {menuPartyWiseLabelList.length > 0 &&
              menuPartyWiseLabelList.includes(
                partyWiseMenuConstants.export,
              ) && (
                <Button
                  onClick={exportSelectedData}
                  style={{ marginBottom: "1px" }}
                >
                  Export
                </Button>
              )}
            <Button onClick={clearFilters} style={{ marginBottom: "1px" }}>
              Clear All filters
            </Button>
          </div>
          <div className="gx-flex-row gx-w-50">
            {menuPartyWiseLabelList.length > 0 &&
              menuPartyWiseLabelList.includes(
                partyWiseMenuConstants.deliver,
              ) && (
                <Button
                  type="primary"
                  icon={() => <i className="icon icon-add" />}
                  size="default"
                  onClick={() => {
                    if (selectedCoil?.length > 1) {
                      message.error("Please select coils of same party");
                    } else if (selectedLocation?.length > 1) {
                      message.error("Please select coils of same location");
                    } else {
                      const newList = selectedRowData.filter((item) => {
                        if (item?.instruction?.length) {
                          return (
                            !item.childInstructions &&
                            item.inwardEntryId &&
                            selectedRowData.length === 1
                          );
                        } else {
                          return true;
                        }
                      });
                      props.setInwardSelectedForDelivery(newList);
                      props.history.push(
                        "/company/partywise-register/delivery",
                      );
                    }
                  }}
                  disabled={!!selectedCBKeys?.length < 1}
                >
                  Deliver
                </Button>
              )}
            {menuPartyWiseLabelList.length > 0 &&
              menuPartyWiseLabelList.includes(
                partyWiseMenuConstants.addInward,
              ) && (
                <Button
                  type="primary"
                  icon={() => <i className="icon icon-add" />}
                  size="default"
                  onClick={() => {
                    props.history.push("/company/inward/create");
                  }}
                >
                  Add Inward
                </Button>
              )}
            <SearchBox
              styleName="gx-flex-1"
              placeholder="Search for coil number or party name..."
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
              }}
            />
          </div>
        </div>
        {showRetrieve && (
          <Modal
            title="Retrieve Plan PDF"
            visible={showRetrieve}
            width={600}
            onOk={() => setShowRetrieve(false)}
            onCancel={() => setShowRetrieve(false)}
          >
            <p>Please click on the Instructions to generate the PDF</p>
            {gets3PDFurl()}
          </Modal>
        )}

        {customerLabel && (
          <Card style={{ marginBottom: 10 }} type="inner" bordered={true}>
            {`${customerLabel} - `}
            <b>
              Total Present Weight: {totalPresentWeight} kgs Total In Stock
              Weight: {totalInStockWeight} kgs
            </b>
          </Card>
        )}
        <Table
          loading={props.inward.loading}
          scroll={{ y: 540 }}
          className="gx-table-responsive"
          columns={columns}
          key={props.inward?.inwardList[0]?.inwardEntryId || pageNo}
          rowKey={(record) => record.key}
          dataSource={props.inward.inwardList}
          onChange={handleChange}
          rowSelection={
            partywisepermission === "ENDUSER_TAG_WISE_PACKETS"
              ? false
              : rowSelection
          }
          pagination={{
            pageSize: 15,
            current: pageNo,
            total: totalPageItems,
          }}
        />
      </Card>
    </div>
  );
};

const mapStateToProps = (state) => ({
  inward: state.inward,
  party: state.party,
});

export default connect(mapStateToProps, {
  fetchInwardList,
  getCoilsByPartyId,
  setInwardSelectedForDelivery,
  getS3PDFUrl,
  getLocationList,
})(List);
