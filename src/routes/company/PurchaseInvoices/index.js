import React from "react";
import asyncComponent from "util/asyncComponent";
import { Redirect, Route, Switch } from "react-router-dom";

const List = asyncComponent(() => import('./List'));

const PurchaseInvoices = ({ match }) => (
  <Switch>
    <Redirect exact from={`${match.url}/`} to={`${match.url}/list`} />
    <Route
      path={`${match.url}/list`}
      component={List}
    />
  </Switch>
);

export default PurchaseInvoices;
