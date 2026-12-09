import React, { useEffect, useRef, useState } from "react";
import { connect } from "react-redux";
import {
  fetchDeliveryList,
  fetchDeliveryListById,
  postDeliveryConfirm,
  deleteByDeliveryId,
  resetDeleteInward,
} from "../../../appRedux/actions";
import { Card, Table, Select, Input, message, Button } from "antd";
import SearchBox from "../../../components/SearchBox";
import ReconcileModal from "./ReconcileModal";
import moment from "moment";
import IntlMessages from "../../../util/IntlMessages";
import useDebounce from "../../../components/useDebounce";

const Option = Select.Option;

function List(props) {
  const [sortedInfo, setSortedInfo] = useState({
    order: "descend",
    columnKey: "createdOn",
  });

  const { totalItems } = props.delivery;

  const [searchValue, setSearchValue] = useState("");
  const [deliveryList, setDeliveryList] = useState(props.delivery.deliveryList);
  const [reconcileModal, setreconcileModal] = useState(false);
  const [deliveryRecord, setDeliveryRecord] = useState();
  const [customerValue, setCustomerValue] = useState("");

  const [pageNo, setPageNo] = React.useState(1);
  const [totalPageItems, setTotalItems] = React.useState(0);

  const columns = [
    {
      title: "Delivery Chalan Number",
      dataIndex: "deliveryId",
      key: "deliveryId",
      render: (text, record) => (
        <span>
          <span
            className="gx-link"
            onClick={() => {
              props.fetchDeliveryListById(record.deliveryDetails.deliveryId);
              props.history.push(
                `delivery/${record.deliveryDetails.deliveryId}`,
              );
            }}
          >
            {record.deliveryDetails.deliveryId}
          </span>
        </span>
      ),
      sorter: true,
      sortOrder: sortedInfo.columnKey === "deliveryId" && sortedInfo.order,
    },
    {
      title: "Delivery Date",
      dataIndex: "deliveryDetails.createdOn",
      render(value) {
        return moment(value).format("DD/MM/YYYY");
      },
      key: "createdOn",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "createdOn" && sortedInfo.order,
    },
    {
      title: "Customer Name",
      dataIndex: "partyName",
      key: "partyName",
    },
    {
      title: "Quantity Delivered",
      dataIndex: "deliveryDetails.totalWeight",
      key: "totalWeight",
    },
    {
      title: "Vehicle Number",
      dataIndex: "deliveryDetails.vehicleNo",
      key: "vehicleNo",
    },
    {
      title: "Customer Invoice Number",
      dataIndex: "deliveryDetails.customerInvoiceNo",
      render: (text, record, index) => (
        <Input
          value={record.deliveryDetails.customerInvoiceNo}
          onChange={onInputChange("customerInvoiceNo", index)}
        />
      ),
    },
    {
      title: "Customer Invoice Date",
      dataIndex: "deliveryDetails.customerInvoiceDate",
      render: (text, record, index) => (
        <Input
          type="date"
          value={record.deliveryDetails.customerInvoiceDate}
          onChange={onInputChange("customerInvoiceDate", index)}
        />
      ),
    },
    {
      title: "Action",
      render: (text, record) => (
        <span>
          <i
            className="icon icon-add-circle"
            onClick={() => handleAdd(record)}
          />
          &nbsp;
          <i
            className="icon icon-trash gx-margin"
            onClick={() => handleDelete(record)}
          />
          <span
            className="gx-link"
            style={{ display: "none" }}
            onClick={() => {
              setDeliveryRecord(record);
              setreconcileModal(true);
            }}
          >
            Reconcile
          </span>
        </span>
      ),
    },
  ];
  const debouncedSearchValue = useDebounce(searchValue, 500);
  const lastSearchRef = useRef("");

  useEffect(() => {
    if (props.delivery.deleteSuccess) {
      message.success("Successfully deleted the coil", 2).then(() => {
        props.fetchDeliveryList(pageNo, 15);
        props.resetDeleteInward();
      });
    }
  }, [props.delivery.deleteSuccess]);

  const handleDelete = (record) => {
    props.deleteByDeliveryId(Number(record.deliveryDetails.deliveryId));
  };

  const handleAdd = (record) => {
    let reqObj = {
      deliveryId: record.deliveryDetails.deliveryId,
      customerInvoiceDate: record.customerInvoiceDate,
      customerInvoiceNo: record.customerInvoice,
    };
    props.postDeliveryConfirm(reqObj);
  };
  const onInputChange = (key, index, type) => (e) => {
    const newData = [...deliveryList];
    newData[index].deliveryDetails[key] = e.target.value;
    setDeliveryList(newData);
  };

  useEffect(() => {
    if (totalItems) {
      setTotalItems(totalItems);
    }
  }, [totalItems]);

  const handleChange = (pagination, filters, sorter) => {
    setPageNo(pagination.current || 1);
    setSortedInfo(sorter);

    props.fetchDeliveryList(
      pagination.current || 1,
      pagination.pageSize,
      debouncedSearchValue,
      customerValue,
      sorter.columnKey,
      sorter.order === "descend" ? "desc" : "asc",
    );
  };

  useEffect(() => {
    props.fetchDeliveryList(
      1,
      15,
      debouncedSearchValue,
      customerValue,
      sortedInfo.columnKey,
      sortedInfo.order === "descend" ? "desc" : "asc",
    );
  }, []);

  useEffect(() => {
    if (debouncedSearchValue === lastSearchRef.current) return;
    lastSearchRef.current = debouncedSearchValue;

    setPageNo(1);
    props.fetchDeliveryList(
      1,
      15,
      debouncedSearchValue,
      customerValue,
      sortedInfo.columnKey,
      sortedInfo.order === "descend" ? "DESC" : "ASC",
    );
  }, [debouncedSearchValue]);

  const handleCustomerChange = (value) => {
    if (value) {
      setCustomerValue(value);
      props.fetchDeliveryList(
        1,
        15,
        searchValue,
        value,
        sortedInfo.columnKey,
        sortedInfo.order,
      );
    } else {
      setDeliveryList(props.delivery.deliveryList);
    }
  };

  const clearFilters = () => {
    setCustomerValue(null);
    props.fetchDeliveryList(pageNo || 1, 15);
  };

  return (
    <div>
      <h1>
        <IntlMessages id="sidebar.company.deliveryItems" />
      </h1>
      <Card>
        <div className="gx-flex-row gx-flex-1" style={{ marginBottom: "20px" }}>
          {reconcileModal ? (
            <ReconcileModal
              showModal={reconcileModal}
              deliveryRecord={deliveryRecord}
            />
          ) : null}
          {/*<SearchBox*/}
          {/*  styleName="gx-flex-1"*/}
          {/*  placeholder="Search for coil number or party name or customer batch No..."*/}
          {/*  value={searchValue}*/}
          {/*  onChange={(e) => setSearchValue(e.target.value)}*/}
          {/*/>*/}
          <div className="table-operations gx-col" style={{ paddingLeft: "0" }}>
            <Select
              showSearch
              style={{ width: 200 }}
              placeholder="Select a customer"
              optionFilterProp="children"
              onChange={handleCustomerChange}
              filterOption={(input, option) =>
                option.props.children
                  .toLowerCase()
                  .indexOf(input.toLowerCase()) >= 0
              }
            >
              {props.party.partyList.length > 0 &&
                props.party.partyList.map((party) => (
                  <Option value={party.nPartyId}>{party.partyName}</Option>
                ))}
            </Select>
            <Button
              style={{ marginBottom: 0, marginLeft: "20px" }}
              onClick={clearFilters}
            >
              Clear All filters
            </Button>
          </div>
        </div>

        <Table
          loading={props.delivery.loading}
          key={
            props.delivery.deliveryList[0]?.deliveryDetails?.deliveryId ||
            pageNo
          }
          rowSelection={false}
          className="gx-table-responsive"
          columns={columns}
          dataSource={props.delivery.deliveryList}
          onChange={handleChange}
          pagination={{
            pageSize: 15,
            current: pageNo,
            total: totalPageItems,
          }}
        />
      </Card>
    </div>
  );
}

const mapStateToProps = (state) => ({
  delivery: state.deliveries,
  party: state.party,
});

export default connect(mapStateToProps, {
  fetchDeliveryList,
  fetchDeliveryListById,
  postDeliveryConfirm,
  deleteByDeliveryId,
  resetDeleteInward,
})(List);
